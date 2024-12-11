-- CreateTable
CREATE TABLE "audiopronunciations" (
    "_id" TEXT NOT NULL,
    "__v" INTEGER,
    "createdAt" DATE,
    "objectId" TEXT NOT NULL,
    "prevSize" INTEGER,
    "projectId" TEXT,
    "size" TEXT NOT NULL,
    "speakerId" TEXT,
    "updatedAt" DATE,

    CONSTRAINT "audiopronunciations_pkey" PRIMARY KEY ("_id")
);

-- CreateTable
CREATE TABLE "examples" (
    "_id" TEXT NOT NULL,
    "__v" INTEGER,
    "archived" BOOLEAN,
    "associatedDefinitionsSchemas" TEXT[],
    "associatedWords" TEXT[],
    "createdAt" DATE,
    "english" JSONB,
    "igbo" JSONB,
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
    "english" TEXT,
    "exampleForSuggestion" BOOLEAN NOT NULL,
    "igbo" TEXT,
    "meaning" TEXT NOT NULL,
    "merged" TEXT,
    "mergedBy" TEXT,
    "nsibidi" TEXT,
    "nsibidiCharacters" JSONB,
    "origin" TEXT,
    "originalExampleId" TEXT,
    "projectId" TEXT,
    "pronunciations" JSONB NOT NULL,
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
CREATE INDEX "objectId_1" ON "audiopronunciations"("objectId");

-- CreateIndex
CREATE INDEX "speakerId_1" ON "audiopronunciations"("speakerId");

-- CreateIndex
CREATE INDEX "projectId_1" ON "audiopronunciations"("projectId");

-- CreateIndex
CREATE INDEX "english_1" ON "examples"("english");

-- CreateIndex
CREATE INDEX "igbo_1" ON "examples"("igbo");

-- CreateIndex
CREATE INDEX "originalExampleId_1" ON "examplesuggestions"("originalExampleId");

-- CreateIndex
CREATE INDEX "associatedWords_1" ON "examplesuggestions"("associatedWords");

-- CreateIndex
CREATE INDEX "authorId_1_mergedBy_1_updatedAt_-1" ON "examplesuggestions"("authorId", "mergedBy", "updatedAt" DESC);

