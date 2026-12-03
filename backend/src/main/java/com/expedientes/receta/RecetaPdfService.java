package com.expedientes.receta;

import com.expedientes.config.AppProperties;
import com.expedientes.consulta.Consulta;
import com.expedientes.paciente.Paciente;
import com.expedientes.usuario.Usuario;
import com.lowagie.text.Chunk;
import com.lowagie.text.Document;
import com.lowagie.text.Element;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.PageSize;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.Rectangle;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import com.lowagie.text.pdf.draw.LineSeparator;
import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.time.format.DateTimeFormatter;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

/** Genera la receta médica en PDF. */
@Service
@RequiredArgsConstructor
public class RecetaPdfService {

    private static final DateTimeFormatter FECHA = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");
    private static final Color PRIMARIO = new Color(14, 116, 144);

    private final AppProperties props;

    public byte[] generar(Receta receta) {
        Consulta consulta = receta.getConsulta();
        Paciente paciente = consulta.getPaciente();
        Usuario medico = consulta.getMedico();

        Font titulo = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18, PRIMARIO);
        Font negrita = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10);
        Font normal = FontFactory.getFont(FontFactory.HELVETICA, 10);
        Font pequena = FontFactory.getFont(FontFactory.HELVETICA, 8, Color.GRAY);

        var out = new ByteArrayOutputStream();
        Document doc = new Document(PageSize.LETTER, 50, 50, 40, 40);
        PdfWriter.getInstance(doc, out);
        doc.open();

        // Encabezado: clínica y médico
        var clinica = props.clinica();
        doc.add(new Paragraph(clinica.nombre(), titulo));
        doc.add(new Paragraph(clinica.direccion() + "  ·  Tel. " + clinica.telefono(), pequena));
        doc.add(Chunk.NEWLINE);
        doc.add(new Paragraph(medico.getNombre(), negrita));
        StringBuilder datosMedico = new StringBuilder();
        if (medico.getEspecialidad() != null) {
            datosMedico.append(medico.getEspecialidad());
        }
        if (medico.getCedulaProfesional() != null) {
            datosMedico.append(datosMedico.isEmpty() ? "" : "  ·  ").append("Cédula profesional: ")
                    .append(medico.getCedulaProfesional());
        }
        doc.add(new Paragraph(datosMedico.toString(), normal));
        doc.add(new Chunk(new LineSeparator(1f, 100f, PRIMARIO, Element.ALIGN_CENTER, -4)));
        doc.add(Chunk.NEWLINE);

        // Datos del paciente
        PdfPTable datos = new PdfPTable(new float[]{3, 1, 2});
        datos.setWidthPercentage(100);
        datos.addCell(celdaDato("Paciente: ", paciente.getNombreCompleto(), negrita, normal));
        datos.addCell(celdaDato("Edad: ", paciente.getEdad() + " años", negrita, normal));
        datos.addCell(celdaDato("Fecha: ", FECHA.format(receta.getFecha()), negrita, normal));
        doc.add(datos);

        Paragraph dx = new Paragraph();
        dx.add(new Chunk("Diagnóstico: ", negrita));
        dx.add(new Chunk(consulta.getDiagnostico(), normal));
        dx.setSpacingBefore(6);
        dx.setSpacingAfter(12);
        doc.add(dx);

        // Medicamentos
        PdfPTable tabla = new PdfPTable(new float[]{3, 2, 2, 2});
        tabla.setWidthPercentage(100);
        for (String h : new String[]{"Medicamento", "Dosis", "Frecuencia", "Duración"}) {
            PdfPCell cell = new PdfPCell(new Phrase(h, FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10, Color.WHITE)));
            cell.setBackgroundColor(PRIMARIO);
            cell.setPadding(6);
            tabla.addCell(cell);
        }
        for (RecetaItem item : receta.getItems()) {
            Phrase med = new Phrase(item.getMedicamento(), negrita);
            if (item.getIndicaciones() != null && !item.getIndicaciones().isBlank()) {
                med.add(new Chunk("\n" + item.getIndicaciones(), pequena));
            }
            tabla.addCell(celda(med));
            tabla.addCell(celda(new Phrase(item.getDosis(), normal)));
            tabla.addCell(celda(new Phrase(item.getFrecuencia(), normal)));
            tabla.addCell(celda(new Phrase(item.getDuracion() == null ? "" : item.getDuracion(), normal)));
        }
        doc.add(tabla);

        if (receta.getIndicacionesGenerales() != null && !receta.getIndicacionesGenerales().isBlank()) {
            Paragraph ind = new Paragraph("Indicaciones generales", negrita);
            ind.setSpacingBefore(12);
            doc.add(ind);
            doc.add(new Paragraph(receta.getIndicacionesGenerales(), normal));
        }

        // Firma
        Paragraph firma = new Paragraph("\n\n\n______________________________\n" + medico.getNombre(), normal);
        firma.setAlignment(Element.ALIGN_CENTER);
        doc.add(firma);
        Paragraph folio = new Paragraph("Folio de receta: " + receta.getId(), pequena);
        folio.setAlignment(Element.ALIGN_CENTER);
        doc.add(folio);

        doc.close();
        return out.toByteArray();
    }

    private static PdfPCell celda(Phrase phrase) {
        PdfPCell cell = new PdfPCell(phrase);
        cell.setPadding(6);
        cell.setBorderColor(Color.LIGHT_GRAY);
        return cell;
    }

    private static PdfPCell celdaDato(String etiqueta, String valor, Font fEtiqueta, Font fValor) {
        Phrase p = new Phrase();
        p.add(new Chunk(etiqueta, fEtiqueta));
        p.add(new Chunk(valor, fValor));
        PdfPCell cell = new PdfPCell(p);
        cell.setBorder(Rectangle.NO_BORDER);
        cell.setPaddingBottom(4);
        return cell;
    }
}
