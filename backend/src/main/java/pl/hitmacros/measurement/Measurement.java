package pl.hitmacros.measurement;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.util.UUID;

/** One weekly measurement of one person. Null field = not measured. */
@Entity
@Table(name = "measurements")
public class Measurement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "person_id", nullable = false)
    private UUID personId;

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
        // for JPA
    }

    public Measurement(UUID personId, Integer week) {
        this.personId = personId;
        this.week = week;
    }

    public Long getId() { return id; }
    public UUID getPersonId() { return personId; }
    public Integer getWeek() { return week; }
    public BigDecimal getWeight() { return weight; }
    public BigDecimal getWaist() { return waist; }
    public BigDecimal getBelly() { return belly; }
    public BigDecimal getThigh() { return thigh; }
    public BigDecimal getChest() { return chest; }
    public BigDecimal getBicepsL() { return bicepsL; }
    public BigDecimal getBicepsP() { return bicepsP; }

    /** Replaces all values (like PUT). The person and week are set by the service. */
    void applyValues(Integer week, MeasurementValues v) {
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
