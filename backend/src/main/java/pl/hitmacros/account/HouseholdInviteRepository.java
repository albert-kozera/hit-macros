package pl.hitmacros.account;

import org.springframework.data.jpa.repository.JpaRepository;

public interface HouseholdInviteRepository extends JpaRepository<HouseholdInvite, String> {

    void deleteByHouseholdId(Long householdId);
}
