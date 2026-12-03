package com.expedientes.common;

public class NotFoundException extends RuntimeException {

    public NotFoundException(String recurso, Long id) {
        super(recurso + " con id " + id + " no encontrado");
    }
}
