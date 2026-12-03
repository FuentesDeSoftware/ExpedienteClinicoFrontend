package com.expedientes.usuario;

import com.expedientes.config.AppProperties;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Crea los usuarios iniciales la primera vez que arranca la aplicación: los de demostración en desarrollo,
 * o solo "admin" con {@code ADMIN_PASSWORD} cuando {@code USUARIOS_DEMO=false} (producción).
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class DataInitializer implements ApplicationRunner {

    private final UsuarioRepository repository;
    private final PasswordEncoder passwordEncoder;
    private final AppProperties props;

    @Override
    public void run(ApplicationArguments args) {
        if (repository.count() > 0) {
            return;
        }
        if (!props.usuariosDemo()) {
            String password = props.adminPassword();
            if (password == null || password.length() < 8) {
                throw new IllegalStateException(
                        "Con USUARIOS_DEMO=false hay que definir ADMIN_PASSWORD (mínimo 8 caracteres) para crear el usuario admin");
            }
            crear("admin", password, "Administrador del Sistema", Rol.ADMIN, null, null);
            log.info("Usuario admin creado con la contraseña de ADMIN_PASSWORD");
            return;
        }
        crear("admin", "admin123", "Administrador del Sistema", Rol.ADMIN, null, null);
        crear("medico", "medico123", "Dra. Laura Sánchez Torres", Rol.MEDICO, "12345678", "Medicina General");
        crear("recepcion", "recepcion123", "Pedro Ramírez", Rol.RECEPCION, null, null);
        log.info("Usuarios demo creados: admin/admin123, medico/medico123, recepcion/recepcion123");
    }

    private void crear(String username, String password, String nombre, Rol rol, String cedula, String especialidad) {
        Usuario u = new Usuario();
        u.setUsername(username);
        u.setPassword(passwordEncoder.encode(password));
        u.setNombre(nombre);
        u.setRol(rol);
        u.setCedulaProfesional(cedula);
        u.setEspecialidad(especialidad);
        repository.save(u);
    }
}
