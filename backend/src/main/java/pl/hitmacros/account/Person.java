package pl.hitmacros.account;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.UUID;

/** A person being measured. Owns measurements. Display name is only a label. */
@Entity
@Table(name = "persons")
public class Person {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "household_id", nullable = false)
    private Long householdId;

    @Column(name = "display_name", nullable = false, length = 40)
    private String displayName;

    @Column(nullable = false)
    private boolean claimable;

    protected Person() {
        // for JPA
    }

    public Person(Long householdId, String displayName, boolean claimable) {
        this.householdId = householdId;
        this.displayName = displayName;
        this.claimable = claimable;
    }

    public UUID getId() { return id; }
    public Long getHouseholdId() { return householdId; }
    public String getDisplayName() { return displayName; }
    public boolean isClaimable() { return claimable; }

    public void moveToHousehold(Long newHouseholdId) {
        this.householdId = newHouseholdId;
    }
}
