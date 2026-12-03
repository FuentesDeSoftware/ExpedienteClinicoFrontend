package com.expedientes.usuario;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public final class UsuarioDtos {

    private UsuarioDtos() {
    }

    public record UsuarioResponse(Long id, String username, String nombre, Rol rol, String cedulaProfesional,
                                  String especialidad, boolean activo) {

        public static UsuarioResponse from(Usuario u) {
            return new UsuarioResponse(u.getId(), u.getUsername(), u.getNombre(), u.getRol(), u.getCedulaProfesional(),
                    u.getEspecialidad(), u.isActivo());
        }
    }

    /** Resumen de un médico, usado al agendar citas. */
    public record MedicoResponse(Long id, String nombre, String especialidad) {

        public static MedicoResponse from(Usuario u) {
            return new MedicoResponse(u.getId(), u.getNombre(), u.getEspecialidad());
        }
    }

    public record CrearUsuarioRequest(
            @NotBlank @Size(min = 3, max = 50) String username,
            @NotBlank @Size(min = 6, max = 72) String password,
            @NotBlank @Size(max = 150) String nombre,
            @NotNull Rol rol,
            @Size(max = 30) String cedulaProfesional,
            @Size(max = 100) String especialidad) {
    }

    /** Para editar; si {@code password} viene vacío se conserva la actual. */
    public record ActualizarUsuarioRequest(
            @NotBlank @Size(max = 150) String nombre,
            @NotNull Rol rol,
            @Size(min = 6, max = 72) String password,
            @Size(max = 30) String cedulaProfesional,
            @Size(max = 100) String especialidad,
            boolean activo) {
    }
}
