package pl.hitmacros.account;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface PersonRepository extends JpaRepository<Person, UUID> {

    List<Person> findAllByHouseholdId(Long householdId);

    long countByHouseholdId(Long householdId);

    Optional<Person> findByIdAndHouseholdId(UUID id, Long householdId);

    /** Start data that no account has taken over yet. */
    @Query("select p from Person p where p.claimable = true and not exists "
            + "(select u from UserAccount u where u.personId = p.id)")
    List<Person> findUnclaimed();
}
