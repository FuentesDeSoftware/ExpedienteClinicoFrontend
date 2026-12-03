package com.expedientes.reporte;

import com.expedientes.config.AppProperties;
import com.expedientes.consulta.Consulta;
import com.expedientes.consulta.ConsultaRepository;
import com.expedientes.paciente.Expediente;
import com.expedientes.paciente.Paciente;
import com.expedientes.paciente.PacienteService;
import java.io.IOException;
import java.io.InputStream;
import java.text.DecimalFormat;
import java.text.DecimalFormatSymbols;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import lombok.Value;
import net.sf.jasperreports.engine.JRException;
import net.sf.jasperreports.engine.JRParameter;
import net.sf.jasperreports.engine.JasperCompileManager;
import net.sf.jasperreports.engine.JasperExportManager;
import net.sf.jasperreports.engine.JasperFillManager;
import net.sf.jasperreports.engine.JasperReport;
import net.sf.jasperreports.engine.data.JRBeanCollectionDataSource;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Genera el expediente clínico del paciente en PDF con JasperReports ({@code reportes/expediente.jrxml}). */
@Service
@RequiredArgsConstructor
public class ExpedienteReporteService {

    private static final String PLANTILLA = "reportes/expediente.jrxml";
    private static final Locale ES_MX = Locale.of("es", "MX");
    private static final DateTimeFormatter FECHA_HORA = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");
    private static final DateTimeFormatter FECHA = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    private static final String SIN_DATO = "—";

    private final PacienteService pacienteService;
    private final ConsultaRepository consultaRepository;
    private final AppProperties props;

    /** La plantilla se compila la primera vez que se usa. */
    private volatile JasperReport plantilla;

    /** Una consulta tal como la lee el reporte (JasperReports accede a los campos por sus getters). */
    @Value
    public static class ConsultaFila {
        String fecha;
        String medico;
        String motivo;
        String signosVitales;
        String diagnostico;
        String tratamiento;
    }

    @Transactional(readOnly = true)
    public byte[] generar(Long pacienteId) {
        Paciente paciente = pacienteService.obtener(pacienteId);
        Expediente expediente = pacienteService.expediente(pacienteId);
        List<ConsultaFila> consultas = consultaRepository.findByPacienteIdOrderByFechaDesc(pacienteId).stream()
                .map(ExpedienteReporteService::fila)
                .toList();

        var clinica = props.clinica();
        Map<String, Object> params = new HashMap<>();
        params.put(JRParameter.REPORT_LOCALE, ES_MX);
        params.put("CLINICA_NOMBRE", clinica.nombre());
        params.put("CLINICA_DETALLE", clinica.direccion() + "  ·  Tel. " + clinica.telefono());
        params.put("FECHA_IMPRESION", FECHA_HORA.format(LocalDateTime.now()));
        params.put("PACIENTE_NOMBRE", paciente.getNombreCompleto());
        params.put("PACIENTE_EDAD", paciente.getEdad() + " años");
        params.put("PACIENTE_SEXO", capitalizar(paciente.getSexo().name()));
        params.put("PACIENTE_CURP", valor(paciente.getCurp()));
        params.put("PACIENTE_NACIMIENTO", FECHA.format(paciente.getFechaNacimiento()));
        params.put("PACIENTE_TIPO_SANGRE", valor(paciente.getTipoSangre()));
        params.put("PACIENTE_TELEFONO", valor(paciente.getTelefono()));
        params.put("PACIENTE_EMERGENCIA", unir("  ·  ",
                paciente.getContactoEmergenciaNombre(), paciente.getContactoEmergenciaTelefono()));
        params.put("ALERGIAS", vacio(expediente.getAlergias()) ? "Sin alergias registradas" : expediente.getAlergias());
        params.put("ANT_HEREDOFAMILIARES", valor(expediente.getAntecedentesHeredofamiliares()));
        params.put("ANT_PATOLOGICOS", valor(expediente.getAntecedentesPatologicos()));
        params.put("ANT_NO_PATOLOGICOS", valor(expediente.getAntecedentesNoPatologicos()));
        params.put("ANT_GINECO_OBSTETRICOS", valor(expediente.getAntecedentesGinecoObstetricos()));
        params.put("MEDICAMENTOS_ACTUALES", valor(expediente.getMedicamentosActuales()));
        params.put("NOTAS", valor(expediente.getNotas()));
        params.put("TOTAL_CONSULTAS", consultas.size());

        try {
            var print = JasperFillManager.fillReport(plantilla(), params, new JRBeanCollectionDataSource(consultas));
            return JasperExportManager.exportReportToPdf(print);
        } catch (JRException e) {
            throw new IllegalStateException("No se pudo generar el expediente del paciente " + pacienteId, e);
        }
    }

    private JasperReport plantilla() throws JRException {
        if (plantilla == null) {
            synchronized (this) {
                if (plantilla == null) {
                    try (InputStream in = new ClassPathResource(PLANTILLA).getInputStream()) {
                        plantilla = JasperCompileManager.compileReport(in);
                    } catch (IOException e) {
                        throw new JRException("No se encontró la plantilla " + PLANTILLA, e);
                    }
                }
            }
        }
        return plantilla;
    }

    private static ConsultaFila fila(Consulta c) {
        return new ConsultaFila(
                FECHA_HORA.format(c.getFecha()),
                c.getMedico().getNombre(),
                valor(c.getMotivo()),
                signosVitales(c),
                valor(c.getDiagnostico()),
                valor(c.getTratamiento()));
    }

    private static String signosVitales(Consulta c) {
        List<String> signos = new ArrayList<>();
        if (c.getPeso() != null) signos.add("Peso " + numero(c.getPeso()) + " kg");
        if (c.getTalla() != null) signos.add("Talla " + numero(c.getTalla()) + " cm");
        if (c.getImc() != null) signos.add("IMC " + numero(c.getImc()));
        if (!vacio(c.getPresionArterial())) signos.add("PA " + c.getPresionArterial() + " mmHg");
        if (c.getFrecuenciaCardiaca() != null) signos.add("FC " + c.getFrecuenciaCardiaca() + " lpm");
        if (c.getFrecuenciaRespiratoria() != null) signos.add("FR " + c.getFrecuenciaRespiratoria() + " rpm");
        if (c.getTemperatura() != null) signos.add("Temp. " + numero(c.getTemperatura()) + " °C");
        if (c.getSaturacionOxigeno() != null) signos.add("SpO₂ " + c.getSaturacionOxigeno() + " %");
        // Espacio no separable dentro de cada signo para que "SpO₂ 97 %" no se parta entre líneas
        return signos.isEmpty() ? "Sin registro"
                : signos.stream().map(s -> s.replace(' ', ' ')).collect(Collectors.joining("  ·  "));
    }

    private static String numero(double n) {
        return new DecimalFormat("0.#", DecimalFormatSymbols.getInstance(ES_MX)).format(n);
    }

    private static String unir(String separador, String... partes) {
        List<String> llenas = Arrays.stream(partes).filter(p -> !vacio(p)).toList();
        return llenas.isEmpty() ? SIN_DATO : String.join(separador, llenas);
    }

    private static String capitalizar(String s) {
        return s.charAt(0) + s.substring(1).toLowerCase(ES_MX);
    }

    private static String valor(String s) {
        return vacio(s) ? SIN_DATO : s;
    }

    private static boolean vacio(String s) {
        return s == null || s.isBlank();
    }
}
