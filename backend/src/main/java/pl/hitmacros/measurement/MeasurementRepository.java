package pl.hitmacros.measurement;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MeasurementRepository extends JpaRepository<Measurement, Long> {

    List<Measurement> findAllByHouseholdIdOrderByPersonAscWeekAsc(Long householdId);

    Optional<Measurement> findByIdAndHouseholdId(Long id, Long householdId);

    boolean existsByHouseholdId(Long householdId);

    boolean existsByHouseholdIdAndPersonAndWeek(Long householdId, String person, Integer week);

    boolean existsByHouseholdIdAndPersonAndWeekAndIdNot(Long householdId, String person, Integer week, Long id);
}
