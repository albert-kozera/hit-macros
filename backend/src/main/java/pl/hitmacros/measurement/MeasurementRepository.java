package pl.hitmacros.measurement;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MeasurementRepository extends JpaRepository<Measurement, Long> {

    List<Measurement> findAllByOrderByPersonAscWeekAsc();

    boolean existsByPersonAndWeek(String person, Integer week);

    boolean existsByPersonAndWeekAndIdNot(String person, Integer week, Long id);
}
