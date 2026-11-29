package pl.hitmacros.account;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "household_invites")
public class HouseholdInvite {

    @Id
    @Column(length = 16)
    private String code;

    @Column(name = "household_id", nullable = false)
    private Long householdId;

    @Column(name = "created_by", nullable = false)
    private UUID createdBy;

    @Column(name = "expires_at", nullable = false)
    private Instant expiresAt;

    protected HouseholdInvite() {
        // for JPA
    }

    public HouseholdInvite(String code, Long householdId, UUID createdBy, Instant expiresAt) {
        this.code = code;
        this.householdId = householdId;
        this.createdBy = createdBy;
        this.expiresAt = expiresAt;
    }

    public String getCode() { return code; }
    public Long getHouseholdId() { return householdId; }
    public Instant getExpiresAt() { return expiresAt; }
}
