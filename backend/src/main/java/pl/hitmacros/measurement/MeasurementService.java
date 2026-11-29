package pl.hitmacros.measurement;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

/** Wszystkie operacje są zawężone do gospodarstwa; cudze id zwraca 404 jak nieistniejące. */
@Service
@Transactional
public class MeasurementService {

    private final MeasurementRepository repository;

    public MeasurementService(MeasurementRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<MeasurementResponse> list(long householdId) {
        return repository.findAllByHouseholdIdOrderByPersonAscWeekAsc(householdId).stream()
                .map(MeasurementResponse::from)
                .toList();
    }

    public MeasurementResponse create(long householdId, MeasurementRequest req) {
        if (repository.existsByHouseholdIdAndPersonAndWeek(householdId, req.person(), req.week())) {
            throw conflict(req.person(), req.week());
        }
        Measurement m = new Measurement(householdId, req.person(), req.week());
        m.applyValues(req.person(), req.week(), req.values());
        return MeasurementResponse.from(repository.save(m));
    }

    public MeasurementResponse update(long householdId, Long id, MeasurementRequest req) {
        Measurement m = repository.findByIdAndHouseholdId(id, householdId).orElseThrow(() -> notFound(id));
        if (repository.existsByHouseholdIdAndPersonAndWeekAndIdNot(householdId, req.person(), req.week(), id)) {
            throw conflict(req.person(), req.week());
        }
        m.applyValues(req.person(), req.week(), req.values());
        return MeasurementResponse.from(m);
    }

    public void delete(long householdId, Long id) {
        Measurement m = repository.findByIdAndHouseholdId(id, householdId).orElseThrow(() -> notFound(id));
        repository.delete(m);
    }

    private static ResponseStatusException conflict(String person, Integer week) {
        return new ResponseStatusException(HttpStatus.CONFLICT,
                "Pomiar dla " + person + ", tydzień " + week + " już istnieje");
    }

    private static ResponseStatusException notFound(Long id) {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "Brak pomiaru o id " + id);
    }
}
