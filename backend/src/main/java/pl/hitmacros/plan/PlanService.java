package pl.hitmacros.plan;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pl.hitmacros.plan.PlanDtos.DayDetail;
import pl.hitmacros.plan.PlanDtos.DayInfo;
import pl.hitmacros.plan.PlanDtos.Item;
import pl.hitmacros.plan.PlanDtos.MealView;
import pl.hitmacros.plan.PlanDtos.PersonMeal;
import pl.hitmacros.plan.PlanDtos.PersonTotals;
import pl.hitmacros.plan.PlanDtos.ShopCategory;
import pl.hitmacros.plan.PlanDtos.ShopItem;
import pl.hitmacros.plan.PlanDtos.ShoppingList;
import pl.hitmacros.web.ApiException;

/**
 * Diet plan logic, ported from the old script.js:
 * - ingredient macros: per 100 g, except "Jajko" (egg) given in pieces, 1 piece = 50 g;
 * - percentages: B x 4, T x 9, W x 4 divided by the day's kcal;
 * - protein per kg: daily protein / body weight;
 * - shopping list: amounts summed per product, extras applied, then multiplied.
 */
@Service
@Transactional(readOnly = true)
public class PlanService {

    /** Display order of shopping categories (same as the old UI). */
    static final List<String> CATEGORY_ORDER = List.of(
            "🥦 Warzywa i Owoce", "🥚 Nabiał i Jajka", "🥩 Mięso", "🌾 Spiżarnia / Suche", "🍱 Gotowe posiłki");

    private final JdbcClient jdbc;

    public PlanService(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public List<DayInfo> days(long householdId) {
        return jdbc.sql("select day_no, title, status from plan_days where household_id = :hh order by day_no")
                .param("hh", householdId)
                .query((rs, n) -> new DayInfo(rs.getInt("day_no"), rs.getString("title"), rs.getString("status")))
                .list();
    }

    public DayDetail day(long householdId, int day) {
        DayInfo info = requireDay(householdId, day);
        List<Person> people = people(householdId);

        record Row(String meal, UUID personId, String product, double amount, String unit,
                   double kcal, double b, double t, double w) {
        }
        List<Row> rows = jdbc.sql("""
                select m.meal_name, m.person_id, m.product, m.amount, m.unit,
                       p.kcal, p.b, p.t, p.w
                from meals m join products p on p.name = m.product
                where m.household_id = :hh and m.day_no = :day
                order by m.id""")
                .param("hh", householdId).param("day", day)
                .query((rs, n) -> new Row(rs.getString(1), rs.getObject(2, UUID.class), rs.getString(3),
                        rs.getDouble(4), rs.getString(5), rs.getDouble(6), rs.getDouble(7),
                        rs.getDouble(8), rs.getDouble(9)))
                .list();

        // Meals in order of first appearance; per meal, per person accumulators.
        Map<String, Map<UUID, Acc>> byMeal = new LinkedHashMap<>();
        Map<UUID, Acc> dayTotals = new LinkedHashMap<>();
        for (Person p : people) {
            dayTotals.put(p.id(), new Acc());
        }
        for (Row r : rows) {
            Map<UUID, Acc> perPerson = byMeal.computeIfAbsent(r.meal(), k -> new LinkedHashMap<>());
            Acc acc = perPerson.computeIfAbsent(r.personId(), k -> new Acc());
            double f = factor(r.product(), r.unit(), r.amount());
            acc.add(r.product(), r.amount(), r.unit(), r.kcal * f, r.b * f, r.t * f, r.w * f);
            dayTotals.get(r.personId()).addMacros(r.kcal * f, r.b * f, r.t * f, r.w * f);
        }

        List<MealView> meals = new ArrayList<>();
        for (Map.Entry<String, Map<UUID, Acc>> meal : byMeal.entrySet()) {
            List<PersonMeal> cols = new ArrayList<>();
            for (Person p : people) {
                Acc acc = meal.getValue().getOrDefault(p.id(), new Acc());
                cols.add(new PersonMeal(p.id(), p.name(), acc.items(), round(acc.kcal), round(acc.b),
                        round(acc.t), round(acc.w)));
            }
            meals.add(new MealView(meal.getKey(), cols));
        }

        List<PersonTotals> totals = new ArrayList<>();
        for (Person p : people) {
            Acc t = dayTotals.get(p.id());
            totals.add(new PersonTotals(p.id(), p.name(), round(t.kcal), round(t.b), round(t.t), round(t.w),
                    percent(t.b, 4, t.kcal), percent(t.t, 9, t.kcal), percent(t.w, 4, t.kcal),
                    p.bodyWeight() == null || p.bodyWeight() == 0 ? null
                            : Math.round(t.b / p.bodyWeight() * 100) / 100.0));
        }
        return new DayDetail(info.day(), info.title(), info.status(), meals, totals);
    }

    public ShoppingList shopping(long householdId, int day, int multiplier) {
        requireDay(householdId, day);
        if (multiplier < 1 || multiplier > 10) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "MULTIPLIER_OUT_OF_RANGE", "multiplier must be 1 to 10");
        }

        record Row(String product, double amount, String unit, String category) {
        }
        List<Row> rows = jdbc.sql("""
                select m.product, m.amount, m.unit, p.category
                from meals m join products p on p.name = m.product
                where m.household_id = :hh and m.day_no = :day
                order by m.id""")
                .param("hh", householdId).param("day", day)
                .query((rs, n) -> new Row(rs.getString(1), rs.getDouble(2), rs.getString(3), rs.getString(4)))
                .list();

        // product -> {amount, unit, category}; unit and category come from the first row seen.
        Map<String, double[]> amounts = new LinkedHashMap<>();
        Map<String, String[]> meta = new LinkedHashMap<>();
        for (Row r : rows) {
            amounts.computeIfAbsent(r.product(), k -> new double[1])[0] += r.amount();
            meta.putIfAbsent(r.product(), new String[] {r.unit(), r.category()});
        }

        List<Extra> extras = jdbc.sql("""
                select kind, product, amount, unit, category from shopping_extras
                where household_id = :hh and day_no = :day order by id""")
                .param("hh", householdId).param("day", day)
                .query((rs, n) -> new Extra(rs.getString(1), rs.getString(2), rs.getObject(3) == null ? 0
                        : rs.getDouble(3), rs.getString(4), rs.getString(5)))
                .list();
        for (Extra e : extras) {
            if ("HIDE".equals(e.kind())) {
                amounts.remove(e.product());
                meta.remove(e.product());
            }
        }
        for (Extra e : extras) {
            if ("ADD".equals(e.kind())) {
                amounts.computeIfAbsent(e.product(), k -> new double[1])[0] += e.amount();
                meta.putIfAbsent(e.product(), new String[] {e.unit(), e.category()});
            }
        }

        Map<String, List<ShopItem>> byCategory = new LinkedHashMap<>();
        for (String c : CATEGORY_ORDER) {
            byCategory.put(c, new ArrayList<>());
        }
        for (Map.Entry<String, double[]> e : amounts.entrySet()) {
            String[] m = meta.get(e.getKey());
            List<ShopItem> bucket = byCategory.get(m[1]);
            if (bucket == null) {
                continue; // unknown category: omitted, as in the old UI
            }
            bucket.add(new ShopItem(e.getKey(), Math.round(e.getValue()[0] * multiplier * 100) / 100.0, m[0]));
        }
        List<ShopCategory> categories = new ArrayList<>();
        byCategory.forEach((name, items) -> {
            if (!items.isEmpty()) {
                categories.add(new ShopCategory(name, items));
            }
        });
        return new ShoppingList(day, multiplier, categories);
    }

    // --- helpers -------------------------------------------------------------------------------

    private record Extra(String kind, String product, double amount, String unit, String category) {
    }

    private record Person(UUID id, String name, Double bodyWeight) {
    }

    private List<Person> people(long householdId) {
        return jdbc.sql("select id, display_name, body_weight from persons where household_id = :hh "
                + "order by created_at, id")
                .param("hh", householdId)
                .query((rs, n) -> new Person(rs.getObject(1, UUID.class), rs.getString(2),
                        rs.getObject(3) == null ? null : rs.getDouble(3)))
                .list();
    }

    private DayInfo requireDay(long householdId, int day) {
        return days(householdId).stream().filter(d -> d.day() == day).findFirst()
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "DAY_NOT_FOUND", "No such plan day"));
    }

    /** Old rule: "Jajko" (egg) given in pieces ("szt") counts 50 g each; everything else is per 100 g. */
    static double factor(String product, String unit, double amount) {
        return ("Jajko".equals(product) && "szt".equals(unit)) ? amount * 0.5 : amount / 100.0;
    }

    private static long round(double v) {
        return Math.round(v);
    }

    private static Long percent(double grams, int kcalPerGram, double kcal) {
        return kcal == 0 ? null : Math.round(grams * kcalPerGram / kcal * 100);
    }

    /** Running sums for one person in one meal (or for a whole day when used as totals). */
    private static final class Acc {
        double kcal;
        double b;
        double t;
        double w;
        private final Map<String, ItemAcc> items = new LinkedHashMap<>();

        void add(String product, double amount, String unit, double k, double pb, double pt, double pw) {
            addMacros(k, pb, pt, pw);
            items.computeIfAbsent(product, p -> new ItemAcc(unit)).amount += amount;
        }

        void addMacros(double k, double pb, double pt, double pw) {
            kcal += k;
            b += pb;
            t += pt;
            w += pw;
        }

        List<Item> items() {
            List<Item> out = new ArrayList<>();
            items.forEach((product, acc) -> out.add(new Item(product, acc.amount, acc.unit)));
            return out;
        }
    }

    private static final class ItemAcc {
        final String unit;
        double amount;

        ItemAcc(String unit) {
            this.unit = unit;
        }
    }
}
