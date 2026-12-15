import jsPDF from "jspdf";
import html2canvas from "html2canvas";

interface InvoiceOrder {
  id: string;
  createdAt: string;
  name: string;
  phone: string;
  wilaya: string;
  baladia: string | null;
  address: string | null;
  total: number;
  delivery: string;
  deliveryType: string;
  items: {
    productName: string;
    quantity: number;
    price: number; // هذا السعر يشمل المنتج فقط
    design?: { name: string; price: number } | null;
  }[];
}

export const generateInvoice = async (order: InvoiceOrder) => {
  // إنشاء عنصر HTML للفاتورة
  const invoiceElement = document.createElement("div");
  
  // تنسيق العملة
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("fr-DZ", {
      style: "currency",
      currency: "DZD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  // حساب المجموع الفرعي الدقيق (المنتجات + التصاميم)
  let subTotal = 0;
  
  const itemsHtml = order.items.map((item, index) => {
    const productTotal = item.price * item.quantity;
    const designPrice = item.design?.price || 0;
    const designTotal = designPrice * item.quantity;
    const lineTotal = productTotal + designTotal;
    
    subTotal += lineTotal;

    return `
      <tr style="border-bottom: 1px solid #eee;">
        <td style="padding: 12px 0;">
          <div style="font-weight: bold; color: #333;">${item.productName}</div>
          ${item.design ? `
            <div style="font-size: 11px; color: #666; margin-top: 4px;">
              <span style="background: #f3f4f6; padding: 2px 6px; border-radius: 4px;">
                Design: ${item.design.name}
              </span>
            </div>
          ` : ''}
        </td>
        <td style="padding: 12px 0; text-align: center; color: #555;">
          ${item.quantity}
        </td>
        <td style="padding: 12px 0; text-align: right; color: #555;">
          <div>${formatCurrency(item.price)}</div>
          ${item.design ? `<div style="font-size: 11px; color: #14532d;">+ ${formatCurrency(item.design.price)} (Design)</div>` : ''}
        </td>
        <td style="padding: 12px 0; text-align: right; font-weight: bold; color: #14532d;">
          ${formatCurrency(lineTotal)}
        </td>
      </tr>
    `;
  }).join('');

  // تكلفة التوصيل
  const deliveryCost = parseFloat(order.delivery || "0");
  const grandTotal = subTotal + deliveryCost;

  // HTML الفاتورة
  invoiceElement.innerHTML = `
    <div style="width: 210mm; min-height: 297mm; padding: 15mm; background: white; box-sizing: border-box; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; position: relative;">
      
      <!-- Header: Logo & Invoice Info -->
      <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 40px;">
        <div>
          <h1 style="margin: 0; font-size: 24px; color: #14532d; letter-spacing: -0.5px;">A&I BIO PACKAGING</h1>
          <p style="margin: 5px 0 0; color: #888; font-size: 12px; letter-spacing: 2px; text-transform: uppercase;">Solutions d'emballage Durable</p>
        </div>
        <div style="text-align: right;">
          <div style="font-size: 32px; font-weight: 200; color: #333; margin-bottom: 5px;">FACTURE</div>
          <div style="font-size: 14px; color: #666;">#${order.id.slice(0, 8).toUpperCase()}</div>
          <div style="font-size: 12px; color: #888; margin-top: 3px;">Date: ${new Date(order.createdAt).toLocaleDateString("fr-FR")}</div>
        </div>
      </div>

      <!-- Client Details Box -->
      <div style="background: #f9fafb; border-radius: 8px; padding: 20px; margin-bottom: 30px; display: flex; gap: 40px;">
        <div style="flex: 1;">
          <div style="font-size: 10px; text-transform: uppercase; color: #999; letter-spacing: 1px; margin-bottom: 8px;">FACTURÉ À</div>
          <div style="font-weight: bold; font-size: 16px; color: #111; margin-bottom: 4px;">${order.name}</div>
          <div style="color: #555; font-size: 13px; line-height: 1.5;">
            ${order.phone}<br>
            ${order.address || 'Adresse non spécifiée'}<br>
            ${order.baladia ? `${order.baladia}, ` : ''}${order.wilaya}
          </div>
        </div>
        <div style="flex: 1; border-left: 1px solid #e5e7eb; padding-left: 30px;">
          <div style="font-size: 10px; text-transform: uppercase; color: #999; letter-spacing: 1px; margin-bottom: 8px;">MODE DE LIVRAISON</div>
          <div style="font-weight: bold; font-size: 14px; color: #111;">
            ${order.deliveryType === "HOME" ? "Livraison à Domicile" : "Récupération au Bureau"}
          </div>
          <div style="color: #14532d; font-size: 12px; margin-top: 5px; background: #dcfce7; display: inline-block; padding: 2px 8px; border-radius: 10px;">
            Paiement à la livraison
          </div>
        </div>
      </div>

      <!-- Items Table -->
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 30px;">
        <thead>
          <tr style="border-bottom: 2px solid #14532d;">
            <th style="text-align: left; padding: 10px 0; color: #14532d; font-size: 11px; text-transform: uppercase; letter-spacing: 1px;">Description</th>
            <th style="text-align: center; padding: 10px 0; color: #14532d; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; width: 60px;">Qté</th>
            <th style="text-align: right; padding: 10px 0; color: #14532d; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; width: 120px;">Prix</th>
            <th style="text-align: right; padding: 10px 0; color: #14532d; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; width: 120px;">Total</th>
          </tr>
        </thead>
        <tbody style="font-size: 13px;">
          ${itemsHtml}
        </tbody>
      </table>

      <!-- Totals -->
      <div style="display: flex; justify-content: flex-end;">
        <div style="width: 250px;">
          <div style="display: flex; justify-content: space-between; padding: 8px 0; color: #666; font-size: 13px;">
            <span>Sous-total</span>
            <span>${formatCurrency(subTotal)}</span>
          </div>
          <div style="display: flex; justify-content: space-between; padding: 8px 0; color: #666; font-size: 13px; border-bottom: 1px solid #eee;">
            <span>Livraison</span>
            <span>${deliveryCost > 0 ? formatCurrency(deliveryCost) : 'Gratuit'}</span>
          </div>
          <div style="display: flex; justify-content: space-between; padding: 15px 0; font-size: 18px; font-weight: bold; color: #14532d;">
            <span>Total</span>
            <span>${formatCurrency(grandTotal)}</span>
          </div>
        </div>
      </div>

      <!-- Footer (Company Info) -->
      <div style="position: absolute; bottom: 15mm; left: 15mm; right: 15mm; border-top: 1px solid #e5e7eb; padding-top: 15px; text-align: center;">
        <div style="font-size: 12px; font-weight: bold; color: #333; margin-bottom: 5px;">A&I BIO PACKAGING</div>
        <div style="font-size: 10px; color: #888; line-height: 1.6;">
          Adresse: Alger - Sidi Bel Abbes, Algérie &bull; Tél: 0667353755 &bull; Email: contact@kraftweb.dz<br>
          Merci de votre confiance. Ce document est une facture générée électroniquement.
        </div>
      </div>

    </div>
  `;

  document.body.appendChild(invoiceElement);

  try {
    await new Promise(resolve => setTimeout(resolve, 500));

    const canvas = await html2canvas(invoiceElement, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: "#ffffff",
      windowWidth: 794
    });

    document.body.removeChild(invoiceElement);

    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4"
    });

    const imgData = canvas.toDataURL("image/png", 1.0);
    pdf.addImage(imgData, "PNG", 0, 0, 210, 297);
    
    pdf.save(`Facture_${order.id.slice(0, 8)}.pdf`);
    
  } catch (error) {
    console.error("PDF Error:", error);
    if (document.body.contains(invoiceElement)) {
      document.body.removeChild(invoiceElement);
    }
  }
};