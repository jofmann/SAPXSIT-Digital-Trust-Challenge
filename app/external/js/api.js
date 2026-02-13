// app/external/js/api.js
const SERVICE_URL = "/service/external";

async function fetchWithAuth(url, options = {}) {
  // Note: Session token is stored in httpOnly cookie (not accessible via document.cookie)
  // The browser automatically sends it when credentials: 'include' is set

  console.log("[API] fetchWithAuth - URL:", url);

  const response = await fetch(url, {
    ...options,
    credentials: "include", // Important: Include httpOnly cookies automatically
  });

  console.log("[API] fetchWithAuth - Response status:", response.status);

  if (response.status === 401) {
    throw new Error(
      "Session expired or invalid. Please request a new verification link.",
    );
  }

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`API Error: ${response.status} - ${errorText}`);
  }

  return response;
}

export async function fetchOrders() {
  const response = await fetchWithAuth(`${SERVICE_URL}/Orders`);
  const data = await response.json();
  return data.value || [];
}

export async function fetchDocuments() {
  const response = await fetchWithAuth(`${SERVICE_URL}/Documents`);
  const data = await response.json();
  return data.value || [];
}

export async function confirmDelivery(deliveryDate, notes) {
  const response = await fetchWithAuth(`${SERVICE_URL}/confirmDelivery`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      deliveryDate,
      notes: notes || "",
    }),
  });

  return await response.json();
}

export async function uploadDocument(orderID, documentID, file) {
  const payload = {
    documentID: String(documentID),
    filename: file.name,
    filetype: file.type || "application/pdf",
    // file,
    order_ID: orderID,
    uploadedBy: "Supplier",
  };
  const response = await fetch(`/service/internal/Documents`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok)
    throw new Error(`createDocument failed: ${response.status}`);

  return await response.json();
}

export async function uploadDocumentContent(docID, file) {
  if (!docID) throw new Error("missing docID");
  const url = `/service/internal/Documents('${encodeURIComponent(docID)}')/content/$value`;
  const response = await fetch(url, {
    method: "PUT",
    headers: {
      "Content-Type": file.type || "application/pdf",
      "x-file-name": file.name,
    },
    body: file,
  });
  if (!response.ok)
    throw new Error(`uploadDocumentContent failed: ${response.status}`);
  return true;
}

export function hasValidSession() {
  // Since the session is in an httpOnly cookie, we can't check it from JavaScript
  // Just check if we have the token in localStorage (saved during redirect)
  return !!localStorage.getItem("external_session");
}


export function getDocumentDownloadUrl(docID) {
  // This function is no longer needed but kept for compatibility
  return null;
}
