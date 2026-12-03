package com.expedientes.usuario;

import com.expedientes.common.BusinessException;
import com.expedientes.common.NotFoundException;
import com.expedientes.usuario.UsuarioDtos.ActualizarUsuarioRequest;
import com.expedientes.usuario.UsuarioDtos.CrearUsuarioRequest;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class UsuarioService {

    private final UsuarioRepository repository;
    private final PasswordEncoder passwordEncoder;

    @Transactional(readOnly = true)
    public List<Usuario> listar() {
        return repository.findAllByOrderByNombre();
    }

    @Transactional(readOnly = true)
    public List<Usuario> medicosActivos() {
        return repository.findByRolAndActivoTrueOrderByNombre(Rol.MEDICO);
    }

    @Transactional(readOnly = true)
    public Usuario obtener(Long id) {
        return repository.findById(id).orElseThrow(() -> new NotFoundException("Usuario", id));
    }

    @Transactional(readOnly = true)
    public Usuario porUsername(String username) {
        return repository.findByUsername(username)
                .orElseThrow(() -> new BusinessException("El usuario autenticado ya no existe"));
    }

    public Usuario crear(CrearUsuarioRequest req) {
        if (repository.existsByUsername(req.username())) {
            throw new BusinessException("El nombre de usuario ya está en uso");
        }
        Usuario u = new Usuario();
        u.setUsername(req.username());
        u.setPassword(passwordEncoder.encode(req.password()));
        u.setNombre(req.nombre());
        u.setRol(req.rol());
        u.setCedulaProfesional(req.cedulaProfesional());
        u.setEspecialidad(req.especialidad());
        return repository.save(u);
    }

    public Usuario actualizar(Long id, ActualizarUsuarioRequest req) {
        Usuario u = obtener(id);
        u.setNombre(req.nombre());
        u.setRol(req.rol());
        u.setCedulaProfesional(req.cedulaProfesional());
        u.setEspecialidad(req.especialidad());
        u.setActivo(req.activo());
        if (req.password() != null && !req.password().isBlank()) {
            u.setPassword(passwordEncoder.encode(req.password()));
        }
        return u;
    }

    /** Baja lógica: el usuario no puede iniciar sesión, pero se conserva su historial. */
    public void desactivar(Long id) {
        obtener(id).setActivo(false);
    }
}
