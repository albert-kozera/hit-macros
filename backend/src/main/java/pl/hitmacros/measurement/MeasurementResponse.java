package pl.hitmacros.measurement;

import java.math.BigDecimal;

public record MeasurementResponse(
        Long id,
        String person,
        Integer week,
        BigDecimal weight,
        BigDecimal waist,
        BigDecimal belly,
        BigDecimal thigh,
        BigDecimal chest,
        BigDecimal bicepsL,
        BigDecimal bicepsP
) {

    static MeasurementResponse from(Measurement m) {
        return new MeasurementResponse(
                m.getId(), m.getPerson(), m.getWeek(),
                m.getWeight(), m.getWaist(), m.getBelly(), m.getThigh(), m.getChest(),
                m.getBicepsL(), m.getBicepsP());
    }
}
