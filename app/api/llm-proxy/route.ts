import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { endpoint, clientId, clientSecret, messages, model } = body;

    if (!endpoint) {
      return NextResponse.json(
        { error: "LLM proxy endpoint is required" },
        { status: 400 }
      );
    }

    if (!clientId || !clientSecret) {
      return NextResponse.json(
        { error: "Client ID and Client Secret are required" },
        { status: 400 }
      );
    }

    if (!messages || messages.length === 0) {
      return NextResponse.json(
        { error: "At least one message is required" },
        { status: 400 }
      );
    }

    const proxyUrl = endpoint.replace(/\/$/, "") + "/chat/completions";

    const payload: Record<string, any> = { messages };
    if (model) {
      payload.model = model;
    }

    const startTime = Date.now();

    const response = await fetch(proxyUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        client_id: clientId,
        client_secret: clientSecret,
      },
      body: JSON.stringify(payload),
    });

    const elapsed = Date.now() - startTime;

    const responseHeaders: Record<string, string> = {};
    response.headers.forEach((value, key) => {
      responseHeaders[key] = value;
    });

    const textData = await response.text();
    let responseData: any;
    try {
      responseData = JSON.parse(textData);
    } catch {
      responseData = { raw: textData };
    }

    const isBlocked =
      response.status === 403 &&
      responseData?.error?.includes?.("deny list");

    return NextResponse.json({
      status: response.status,
      statusText: response.statusText,
      headers: responseHeaders,
      data: responseData,
      time: elapsed,
      isBlocked,
    });
  } catch (error) {
    return NextResponse.json(
      {
        status: 500,
        statusText: "Internal Server Error",
        headers: {},
        data: { error: String(error) },
        time: 0,
        isBlocked: false,
      },
      { status: 200 }
    );
  }
}
