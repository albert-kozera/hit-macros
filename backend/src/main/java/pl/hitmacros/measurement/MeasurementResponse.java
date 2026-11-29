package pl.hitmacros.measurement;

import java.math.BigDecimal;
import java.util.UUID;

public record MeasurementResponse(
        Long id,
        UUID personId,
        String personName,
        Integer week,
        BigDecimal weight,
        BigDecimal waist,
        BigDecimal belly,
        BigDecimal thigh,
        BigDecimal chest,
        BigDecimal bicepsL,
        BigDecimal bicepsP
) {

    static MeasurementResponse from(Measurement m, String personName) {
        return new MeasurementResponse(
                m.getId(), m.getPersonId(), personName, m.getWeek(),
                m.getWeight(), m.getWaist(), m.getBelly(), m.getThigh(), m.getChest(),
                m.getBicepsL(), m.getBicepsP());
    }
}
