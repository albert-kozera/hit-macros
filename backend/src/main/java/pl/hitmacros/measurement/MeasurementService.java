package pl.hitmacros.measurement;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional
public class MeasurementService {

    private final MeasurementRepository repository;

    public MeasurementService(MeasurementRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<MeasurementResponse> list() {
        return repository.findAllByOrderByPersonAscWeekAsc().stream()
                .map(MeasurementResponse::from)
                .toList();
    }

    public MeasurementResponse create(MeasurementRequest req) {
        if (repository.existsByPersonAndWeek(req.person(), req.week())) {
            throw conflict(req.person(), req.week());
        }
        Measurement m = new Measurement(req.person(), req.week());
        m.applyValues(req.person(), req.week(), req.values());
        return MeasurementResponse.from(repository.save(m));
    }

    public MeasurementResponse update(Long id, MeasurementRequest req) {
        Measurement m = repository.findById(id).orElseThrow(() -> notFound(id));
        if (repository.existsByPersonAndWeekAndIdNot(req.person(), req.week(), id)) {
            throw conflict(req.person(), req.week());
        }
        m.applyValues(req.person(), req.week(), req.values());
        return MeasurementResponse.from(m);
    }

    public void delete(Long id) {
        if (!repository.existsById(id)) {
            throw notFound(id);
        }
        repository.deleteById(id);
    }

    private static ResponseStatusException conflict(String person, Integer week) {
        return new ResponseStatusException(HttpStatus.CONFLICT,
                "Pomiar dla " + person + ", tydzień " + week + " już istnieje");
    }

    private static ResponseStatusException notFound(Long id) {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "Brak pomiaru o id " + id);
    }
}
