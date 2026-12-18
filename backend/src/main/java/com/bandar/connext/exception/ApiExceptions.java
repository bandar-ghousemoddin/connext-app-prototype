package com.bandar.connext.exception;
public final class ApiExceptions {
    private ApiExceptions() {}
    public static class NotFoundException extends RuntimeException {
        public NotFoundException(String message) { super(message); }
    }
    public static class BadRequestException extends RuntimeException {
        public BadRequestException(String message) { super(message); }
    }
}
