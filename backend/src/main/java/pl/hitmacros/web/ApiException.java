package pl.hitmacros.web;

import org.springframework.http.HttpStatus;

/**
 * An error with a stable, machine-readable code (English identifier, e.g. INVITE_EXPIRED).
 * The frontend maps the code to a localized message; the message here is only a fallback.
 */
public class ApiException extends RuntimeException {

    private final HttpStatus status;
    private final String code;

    public ApiException(HttpStatus status, String code, String message) {
        super(message);
        this.status = status;
        this.code = code;
    }

    public HttpStatus getStatus() { return status; }
    public String getCode() { return code; }
}
