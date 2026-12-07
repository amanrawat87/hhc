import { NextResponse } from "next/server";
import { CMS_REGISTRY } from "@/lib/cmsRegistry";
import {
  handleCmsCreate,
  handleCmsDelete,
  handleCmsList,
  handleCmsUpdate,
} from "@/lib/cmsCrud";

async function resolveConfig(paramsPromise) {
  const { resource } = await paramsPromise;
  return CMS_REGISTRY[resource] || null;
}

export async function GET(request, context) {
  const config = await resolveConfig(context.params);
  if (!config) {
    return NextResponse.json({ error: "Unknown CMS resource." }, { status: 404 });
  }
  return handleCmsList(request, config);
}

export async function POST(request, context) {
  const config = await resolveConfig(context.params);
  if (!config) {
    return NextResponse.json({ error: "Unknown CMS resource." }, { status: 404 });
  }
  return handleCmsCreate(request, config);
}

export async function PUT(request, context) {
  const config = await resolveConfig(context.params);
  if (!config) {
    return NextResponse.json({ error: "Unknown CMS resource." }, { status: 404 });
  }
  return handleCmsUpdate(request, config);
}

export async function DELETE(request, context) {
  const config = await resolveConfig(context.params);
  if (!config) {
    return NextResponse.json({ error: "Unknown CMS resource." }, { status: 404 });
  }
  return handleCmsDelete(request, config);
}
