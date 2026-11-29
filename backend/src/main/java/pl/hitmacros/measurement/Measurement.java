package pl.hitmacros.measurement;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.math.BigDecimal;

@Entity
@Table(name = "measurements")
public class Measurement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "household_id", nullable = false)
    private Long householdId;

    @Column(nullable = false, length = 20)
    private String person;

    @Column(nullable = false)
    private Integer week;

    @Column(precision = 5, scale = 1)
    private BigDecimal weight;

    @Column(precision = 5, scale = 1)
    private BigDecimal waist;

    @Column(precision = 5, scale = 1)
    private BigDecimal belly;

    @Column(precision = 5, scale = 1)
    private BigDecimal thigh;

    @Column(precision = 5, scale = 1)
    private BigDecimal chest;

    @Column(name = "biceps_l", precision = 5, scale = 1)
    private BigDecimal bicepsL;

    @Column(name = "biceps_p", precision = 5, scale = 1)
    private BigDecimal bicepsP;

    protected Measurement() {
        // dla JPA
    }

    public Measurement(Long householdId, String person, Integer week) {
        this.householdId = householdId;
        this.person = person;
        this.week = week;
    }

    public Long getId() { return id; }
    public Long getHouseholdId() { return householdId; }
    public String getPerson() { return person; }
    public Integer getWeek() { return week; }
    public BigDecimal getWeight() { return weight; }
    public BigDecimal getWaist() { return waist; }
    public BigDecimal getBelly() { return belly; }
    public BigDecimal getThigh() { return thigh; }
    public BigDecimal getChest() { return chest; }
    public BigDecimal getBicepsL() { return bicepsL; }
    public BigDecimal getBicepsP() { return bicepsP; }

    /** Przepisuje wszystkie pola pomiaru (pełna zamiana, jak PUT). */
    void applyValues(String person, Integer week, MeasurementValues v) {
        this.person = person;
        this.week = week;
        this.weight = v.weight();
        this.waist = v.waist();
        this.belly = v.belly();
        this.thigh = v.thigh();
        this.chest = v.chest();
        this.bicepsL = v.bicepsL();
        this.bicepsP = v.bicepsP();
    }
}
