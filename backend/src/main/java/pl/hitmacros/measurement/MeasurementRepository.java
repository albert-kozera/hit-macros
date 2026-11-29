package pl.hitmacros.measurement;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface MeasurementRepository extends JpaRepository<Measurement, Long> {

    /** All measurements of persons in one household. */
    @Query("select m from Measurement m join Person p on p.id = m.personId "
            + "where p.householdId = :householdId order by p.displayName, m.week")
    List<Measurement> findForHousehold(@Param("householdId") Long householdId);

    @Query("select m from Measurement m join Person p on p.id = m.personId "
            + "where m.id = :id and p.householdId = :householdId")
    Optional<Measurement> findInHousehold(@Param("id") Long id, @Param("householdId") Long householdId);

    boolean existsByPersonId(UUID personId);

    boolean existsByPersonIdAndWeek(UUID personId, Integer week);

    boolean existsByPersonIdAndWeekAndIdNot(UUID personId, Integer week, Long id);
}
