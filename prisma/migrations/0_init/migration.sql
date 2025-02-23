-- CreateTable
CREATE TABLE "examples" (
    "id" TEXT NOT NULL,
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
    "viewableSectionIds" TEXT[],

    CONSTRAINT "examples_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "examplesuggestions" (
    "id" TEXT NOT NULL,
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
    "viewableSectionIds" TEXT[],

    CONSTRAINT "examplesuggestions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "examples_projectId_idx" ON "examples"("projectId");

-- CreateIndex
CREATE INDEX "examplesuggestions_originalExampleId_idx" ON "examplesuggestions"("originalExampleId");

-- CreateIndex
CREATE INDEX "examplesuggestions_associatedWords_idx" ON "examplesuggestions"("associatedWords");

-- CreateIndex
CREATE INDEX "examplesuggestions_authorId_mergedBy_updatedAt_idx" ON "examplesuggestions"("authorId", "mergedBy", "updatedAt" DESC);

-- CreateIndex
CREATE INDEX "examplesuggestions_projectId_idx" ON "examplesuggestions"("projectId");

