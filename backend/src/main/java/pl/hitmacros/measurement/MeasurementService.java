package pl.hitmacros.measurement;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pl.hitmacros.web.ApiException;
import pl.hitmacros.account.Person;
import pl.hitmacros.account.PersonRepository;

/** Every operation is scoped to the caller's household. Foreign ids answer 404, like missing ones. */
@Service
@Transactional
public class MeasurementService {

    private final MeasurementRepository measurements;
    private final PersonRepository persons;

    public MeasurementService(MeasurementRepository measurements, PersonRepository persons) {
        this.measurements = measurements;
        this.persons = persons;
    }

    @Transactional(readOnly = true)
    public List<MeasurementResponse> list(long householdId) {
        Map<UUID, String> names = namesById(householdId);
        return measurements.findForHousehold(householdId).stream()
                .map(m -> MeasurementResponse.from(m, names.get(m.getPersonId())))
                .toList();
    }

    public MeasurementResponse create(long householdId, MeasurementRequest req) {
        Person person = personIn(householdId, req.personId());
        if (measurements.existsByPersonIdAndWeek(person.getId(), req.week())) {
            throw conflict(person, req.week());
        }
        Measurement m = new Measurement(person.getId(), req.week());
        m.applyValues(req.week(), req.values());
        return MeasurementResponse.from(measurements.save(m), person.getDisplayName());
    }

    public MeasurementResponse update(long householdId, Long id, MeasurementRequest req) {
        Measurement m = inHousehold(householdId, id);
        if (!m.getPersonId().equals(req.personId())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "PERSON_CHANGE_FORBIDDEN", "A measurement cannot change its person");
        }
        Person person = personIn(householdId, m.getPersonId());
        if (measurements.existsByPersonIdAndWeekAndIdNot(person.getId(), req.week(), id)) {
            throw conflict(person, req.week());
        }
        m.applyValues(req.week(), req.values());
        return MeasurementResponse.from(m, person.getDisplayName());
    }

    public void delete(long householdId, Long id) {
        measurements.delete(inHousehold(householdId, id));
    }

    private Measurement inHousehold(long householdId, Long id) {
        return measurements.findInHousehold(id, householdId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "MEASUREMENT_NOT_FOUND", "No measurement with id " + id));
    }

    private Person personIn(long householdId, UUID personId) {
        return persons.findByIdAndHouseholdId(personId, householdId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "PERSON_NOT_FOUND", "Unknown person"));
    }

    private Map<UUID, String> namesById(long householdId) {
        return persons.findAllByHouseholdId(householdId).stream()
                .collect(Collectors.toMap(Person::getId, Person::getDisplayName, (a, b) -> a));
    }

    private static ApiException conflict(Person person, Integer week) {
        return new ApiException(HttpStatus.CONFLICT, "MEASUREMENT_CONFLICT",
                "A measurement for " + person.getDisplayName() + ", week " + week + " already exists");
    }
}
