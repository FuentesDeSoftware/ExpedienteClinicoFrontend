package com.expedientes.auth;

import com.expedientes.usuario.Usuario;
import com.expedientes.usuario.UsuarioService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

/** Acceso al usuario que hace la petición actual. */
@Component
@RequiredArgsConstructor
public class CurrentUser {

    private final UsuarioService usuarioService;

    public String username() {
        return SecurityContextHolder.getContext().getAuthentication().getName();
    }

    public Usuario get() {
        return usuarioService.porUsername(username());
    }
}
