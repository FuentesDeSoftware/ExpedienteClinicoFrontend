package com.expedientes.auth;

import com.expedientes.usuario.UsuarioDtos.UsuarioResponse;
import jakarta.validation.constraints.NotBlank;

public final class AuthDtos {

    private AuthDtos() {
    }

    public record LoginRequest(@NotBlank String username, @NotBlank String password) {
    }

    public record LoginResponse(String token, long expiresIn, UsuarioResponse usuario) {
    }
}
