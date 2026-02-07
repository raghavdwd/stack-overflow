import { db, voteCollection } from "@/models/name";
import { databases } from "@/models/server/config";
import { Query } from "appwrite";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  return new Response("Hello, World!");
}

export async function POST(request: NextRequest) {
  try {
    //grab tha data
    const { votedById, voteStatus, type, typeId } = await request.json();
    //list documents
    const response = await databases.listDocuments(db, voteCollection, [
      Query.equal("votedById", votedById),
      Query.equal("type", type),
      Query.equal("typeId", typeId),
    ]);
    if (response.documents.length > 0) {
      return NextResponse.json(
        { error: "Vote already exists" },
        {
          status: 400,
        }
      );
    }
    //that means we need to create a new vote
    if (response.documents[0]?.voteStatus !== voteStatus) {
    }

    return NextResponse.json(
      { success: true },
      {
        status: 200,
      }
    );
  } catch (error: any) {
    return NextResponse.json(
      {
        error: error?.message || "Error creating vote",
      },
      {
        status: error?.status || 500,
      }
    );
  }
}
