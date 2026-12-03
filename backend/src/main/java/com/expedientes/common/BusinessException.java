package com.expedientes.common;

/** Error de regla de negocio (p. ej. choque de horario); se responde con 409. */
public class BusinessException extends RuntimeException {

    public BusinessException(String message) {
        super(message);
    }
}
