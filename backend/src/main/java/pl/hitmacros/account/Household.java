package pl.hitmacros.account;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** Gospodarstwo domowe = para. Dane (plan, pomiary) są wspólne dla jego członków. */
@Entity
@Table(name = "households")
public class Household {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 80)
    private String name;

    protected Household() {
        // dla JPA
    }

    public Household(String name) {
        this.name = name;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
}
