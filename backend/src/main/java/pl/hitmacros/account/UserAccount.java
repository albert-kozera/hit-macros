package pl.hitmacros.account;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.UUID;

/** A login. Points to exactly one person. */
@Entity
@Table(name = "users")
public class UserAccount {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, unique = true, length = 255)
    private String email;

    @Column(name = "password_hash", nullable = false, length = 100)
    private String passwordHash;

    @Column(name = "display_name", nullable = false, length = 40)
    private String displayName;

    @Column(nullable = false, length = 10)
    private String role;

    @Column(name = "person_id", nullable = false, unique = true)
    private UUID personId;

    @Column(nullable = false, length = 20)
    private String theme = "light";

    @Column(name = "column_order", nullable = false, length = 10)
    private String columnOrder = "OWN_LEFT";

    protected UserAccount() {
        // for JPA
    }

    public UserAccount(String email, String passwordHash, String displayName, String role, UUID personId) {
        this.email = email;
        this.passwordHash = passwordHash;
        this.displayName = displayName;
        this.role = role;
        this.personId = personId;
    }

    public UUID getId() { return id; }
    public String getEmail() { return email; }
    public String getPasswordHash() { return passwordHash; }
    public String getDisplayName() { return displayName; }
    public String getRole() { return role; }
    public UUID getPersonId() { return personId; }

    public String getTheme() { return theme; }
    public String getColumnOrder() { return columnOrder; }

    public void changeSettings(String newTheme, String newColumnOrder) {
        if (newTheme != null) this.theme = newTheme;
        if (newColumnOrder != null) this.columnOrder = newColumnOrder;
    }

    public void linkPerson(UUID newPersonId) {
        this.personId = newPersonId;
    }
}
