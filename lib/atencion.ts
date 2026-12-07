/**
 * Mantenimientos atendidos en un mes, por quién los hizo.
 * Interno: hojas de servicio del personal propio.
 * Externo: hojas de servicio de proveedores y facturas subidas en Gastos (una factura = un servicio,
 * aunque tenga varios conceptos). Hoy una hoja y una factura no se pueden ligar: si un proveedor
 * llena hoja y además se sube su factura, el servicio cuenta dos veces.
 */
export function atencionDelMes(
  mes: string,
  hojas: { mes: string; tecnico_id: string | null }[],
  externos: Set<string>,
  gastos: { id: number; fecha: string; factura_uuid?: string | null; factura_path?: string | null }[],
) {
  const delMes = hojas.filter((h) => h.mes === mes);
  const hojasExternas = delMes.filter((h) => h.tecnico_id && externos.has(h.tecnico_id)).length;
  const facturas = new Set<string | number>();
  for (const g of gastos) {
    // El folio fiscal se conserva al pagar; el archivo es lo único que tienen las facturas sin XML.
    if (g.fecha.slice(0, 7) === mes && (g.factura_uuid || g.factura_path)) facturas.add(g.factura_uuid || g.factura_path || g.id);
  }
  return { mes, interno: delMes.length - hojasExternas, externo: hojasExternas + facturas.size, facturas: facturas.size };
}
