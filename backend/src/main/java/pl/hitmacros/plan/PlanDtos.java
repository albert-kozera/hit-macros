package pl.hitmacros.plan;

import java.util.List;
import java.util.UUID;

/** Read models returned by the plan API. Macros are rounded to whole numbers, as in the old UI. */
public final class PlanDtos {

    private PlanDtos() {
    }

    public record DayInfo(int day, String title, String status) {
    }

    public record Item(String product, double amount, String unit) {
    }

    public record PersonMeal(UUID personId, String personName, List<Item> items,
                             long kcal, long b, long t, long w) {
    }

    public record MealView(String name, List<PersonMeal> persons) {
    }

    public record PersonTotals(UUID personId, String personName, long kcal, long b, long t, long w,
                               Long percentB, Long percentT, Long percentW, Double proteinPerKg) {
    }

    public record DayDetail(int day, String title, String status, List<MealView> meals,
                            List<PersonTotals> totals) {
    }

    public record ShopItem(String product, double amount, String unit) {
    }

    public record ShopCategory(String name, List<ShopItem> items) {
    }

    public record ShoppingList(int day, int multiplier, List<ShopCategory> categories) {
    }
}
