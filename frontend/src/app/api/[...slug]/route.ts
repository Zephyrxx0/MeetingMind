import { NextRequest, NextResponse } from "next/server";

async function proxyRequest(request: NextRequest, { params }: { params: { slug: string[] } }) {
  try {
    const apiUrl =
      process.env.MEETINGMIND_API_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      (process.env.NODE_ENV === "development"
        ? "http://localhost:8080"
        : "https://meetingmind-api-724615471177.us-central1.run.app");

    const normalizedApiUrl = apiUrl.replace(/\/$/, "");
    const backendPath = params.slug.join("/");

    // We only proxy GET, POST, PUT, DELETE
    const method = request.method;
    let body;
    if (method !== "GET" && method !== "HEAD") {
      body = await request.text();
    }

    const response = await fetch(`${normalizedApiUrl}/api/v1/${backendPath}`, {
      method,
      headers: {
        "Content-Type": request.headers.get("content-type") || "application/json",
      },
      body: body || undefined,
    });

    const text = await response.text();
    if (!response.ok) {
      console.error(`Backend returned ${response.status}: ${text}`);
      return new NextResponse(text, { status: response.status, headers: { "Content-Type": "text/plain" } });
    }

    return new NextResponse(text, {
      status: response.status,
      headers: {
        "Content-Type": response.headers.get("content-type") || "application/json",
      },
    });
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : "Network error";
    console.error("Proxy fetch error:", errorMsg);
    return NextResponse.json({ error: "Failed to reach backend API", details: errorMsg }, { status: 502 });
  }
}

export const GET = proxyRequest;
export const POST = proxyRequest;
export const PUT = proxyRequest;
export const DELETE = proxyRequest;
