package com.expedientes.auth;

import com.expedientes.auth.AuthDtos.LoginRequest;
import com.expedientes.auth.AuthDtos.LoginResponse;
import com.expedientes.usuario.Usuario;
import com.expedientes.usuario.UsuarioDtos.UsuarioResponse;
import com.expedientes.usuario.UsuarioService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final UsuarioService usuarioService;
    private final JwtService jwtService;
    private final CurrentUser currentUser;

    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest req) {
        var auth = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(req.username(), req.password()));
        Usuario usuario = usuarioService.porUsername(auth.getName());
        return new LoginResponse(jwtService.generarToken(usuario), jwtService.expiration().toSeconds(),
                UsuarioResponse.from(usuario));
    }

    @GetMapping("/me")
    public UsuarioResponse me() {
        return UsuarioResponse.from(currentUser.get());
    }
}
