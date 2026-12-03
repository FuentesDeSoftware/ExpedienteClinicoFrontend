package com.expedientes.cita;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

import com.expedientes.common.BusinessException;
import com.expedientes.paciente.PacienteService;
import com.expedientes.usuario.UsuarioService;
import java.time.LocalDateTime;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

@ExtendWith(MockitoExtension.class)
class CitaServiceTest {

    private static final Long MEDICO = 2L;
    private static final LocalDateTime DIEZ = LocalDateTime.of(2026, 12, 1, 10, 0);

    @Mock
    CitaRepository repository;
    @Mock
    PacienteService pacienteService;
    @Mock
    UsuarioService usuarioService;

    CitaService service;

    @BeforeEach
    void setUp() {
        service = new CitaService(repository, pacienteService, usuarioService);
        // Cita existente de 10:00 a 10:30
        when(repository.activasDelMedicoEntre(eq(MEDICO), any(), any())).thenReturn(List.of(cita(1L, DIEZ, 30)));
    }

    @Test
    void rechazaCitaQueSeTraslapa() {
        assertThatThrownBy(() -> service.validarDisponibilidad(MEDICO, DIEZ.plusMinutes(15), 30, null))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("se traslapa");
    }

    @Test
    void rechazaCitaQueEnvuelveALaExistente() {
        assertThatThrownBy(() -> service.validarDisponibilidad(MEDICO, DIEZ.minusMinutes(30), 120, null))
                .isInstanceOf(BusinessException.class);
    }

    @Test
    void permiteCitaContigua() {
        assertThatCode(() -> service.validarDisponibilidad(MEDICO, DIEZ.plusMinutes(30), 30, null))
                .doesNotThrowAnyException();
        assertThatCode(() -> service.validarDisponibilidad(MEDICO, DIEZ.minusMinutes(30), 30, null))
                .doesNotThrowAnyException();
    }

    @Test
    void ignoraLaPropiaCitaAlEditar() {
        assertThatCode(() -> service.validarDisponibilidad(MEDICO, DIEZ.plusMinutes(10), 30, 1L))
                .doesNotThrowAnyException();
    }

    private static Cita cita(Long id, LocalDateTime inicio, int minutos) {
        Cita c = new Cita();
        ReflectionTestUtils.setField(c, "id", id);
        c.setFechaHora(inicio);
        c.setDuracionMinutos(minutos);
        return c;
    }
}
