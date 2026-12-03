package com.expedientes.reporte;

import com.expedientes.common.Roles;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Reportes imprimibles generados con JasperReports. */
@RestController
@RequestMapping("/api/reportes")
@RequiredArgsConstructor
public class ReporteController {

    private final ExpedienteReporteService expedienteReporte;

    @GetMapping(value = "/pacientes/{id}/expediente", produces = MediaType.APPLICATION_PDF_VALUE)
    @PreAuthorize(Roles.CLINICO)
    public ResponseEntity<byte[]> expediente(@PathVariable Long id) {
        byte[] pdf = expedienteReporte.generar(id);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.inline().filename("expediente-" + id + ".pdf").build().toString())
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdf);
    }
}
