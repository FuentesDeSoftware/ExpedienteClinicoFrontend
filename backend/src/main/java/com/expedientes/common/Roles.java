package com.expedientes.common;

/** Expresiones de autorización reutilizables en {@code @PreAuthorize}. */
public final class Roles {

    public static final String ADMIN = "hasRole('ADMIN')";
    public static final String CLINICO = "hasAnyRole('ADMIN','MEDICO')";
    public static final String TODOS = "hasAnyRole('ADMIN','MEDICO','RECEPCION')";

    private Roles() {
    }
}
