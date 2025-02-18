-- CreateTable
CREATE TABLE "examples" (
    "_id" TEXT NOT NULL,
    "archived" BOOLEAN,
    "associatedDefinitionsSchemas" TEXT[],
    "associatedWords" TEXT[],
    "createdAt" DATE,
    "english" JSONB,
    "meaning" TEXT,
    "nsibidi" TEXT,
    "nsibidiCharacters" JSONB,
    "projectId" TEXT NOT NULL,
    "source" JSONB NOT NULL,
    "style" TEXT NOT NULL,
    "translations" JSONB[],
    "type" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "examples_pkey" PRIMARY KEY ("_id")
);

-- CreateTable
CREATE TABLE "examplesuggestions" (
    "_id" TEXT NOT NULL,
    "approvals" TEXT[],
    "associatedDefinitionsSchemas" TEXT[],
    "associatedWords" TEXT[],
    "authorEmail" TEXT,
    "authorId" TEXT,
    "createdAt" DATE,
    "denials" TEXT[],
    "editorsNotes" TEXT NOT NULL,
    "exampleForSuggestion" BOOLEAN NOT NULL,
    "meaning" TEXT NOT NULL,
    "merged" TEXT,
    "mergedBy" TEXT,
    "nsibidi" TEXT,
    "nsibidiCharacters" JSONB,
    "origin" TEXT,
    "originalExampleId" TEXT,
    "projectId" TEXT NOT NULL,
    "source" JSONB NOT NULL,
    "style" TEXT NOT NULL,
    "translations" JSONB[],
    "type" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "userComments" TEXT NOT NULL,
    "userInteractions" TEXT[],

    CONSTRAINT "examplesuggestions_pkey" PRIMARY KEY ("_id")
);

-- CreateIndex
CREATE INDEX "examples_english_idx" ON "examples"("english");

-- CreateIndex
CREATE INDEX "examples_projectId_idx" ON "examples"("projectId");

-- CreateIndex
CREATE INDEX "originalExampleId_1" ON "examplesuggestions"("originalExampleId");

-- CreateIndex
CREATE INDEX "associatedWords_1" ON "examplesuggestions"("associatedWords");

-- CreateIndex
CREATE INDEX "authorId_1_mergedBy_1_updatedAt_-1" ON "examplesuggestions"("authorId", "mergedBy", "updatedAt" DESC);

-- CreateIndex
CREATE INDEX "examplesuggestions_projectId_idx" ON "examplesuggestions"("projectId");

