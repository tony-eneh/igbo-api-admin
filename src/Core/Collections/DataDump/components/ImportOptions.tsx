import React from 'react';
import { LuFileJson, LuFileSpreadsheet, LuFileText } from 'react-icons/lu';

export enum ImportOptions {
  PLAIN_TEXT = 'text',
  JSON = 'json',
  CSV = 'csv',
}

export const ImportOptionsLabels = {
  [ImportOptions.PLAIN_TEXT]: {
    value: ImportOptions.PLAIN_TEXT,
    label: 'Plain text',
    icon: <LuFileText />,
    markdown: `
## Plain Text File
Plain text files are a quick and easy way for you to upload a lot of sentence text
data into your project.

### Setup guide
#### Step 1: Select a text file
Click on the file picker to select a text file that includes sentences that are
separated by a new line.
Each sentence in your text file will be uploaded as a sentence draft.

**Plain text file example:**
\`\`\`txt
First sentence with text
Second sentence with text
Third sentence with text
\`\`\`

#### Step 2: Select your sentence language
Select the language that your sentences use. Please ensure that all your sentences
use the same language in order for them to be labeled correctly within the project.

If you don't see a language in the dropdown, please <a href="mailto:enyim@nkowaokwu.com">contact us</a>
so we can add it.

#### Step 3: Upload your sentences
Click on the Upload sentences button and wait for all your sentences to be uploaded.

**Do not** leave this page while your sentences are uploading.

You can see the status of all your uploaded sentences below the upload sentence button.
`,
  },
  [ImportOptions.JSON]: {
    value: ImportOptions.JSON,
    label: 'JSON',
    icon: <LuFileJson />,
    markdown: `
## JSON
JSON files allows you to import more complex data allowing your team to get started
even faster.

### Setup guide
#### Step 1: Select a JSON file
Click on the file picker to select a JSON file that includes sentence data.

**JSON file example:**
\`\`\`json
[
  {
    "source": {
      "text": "source text",
      "language": "ibo", // Valid ISO 639 language code
      "pronunciations": [
        {
          "audio": "https://uri-to-audio"
        }
      ]
    },
    "translations": [
      {
        "text": "english translation text",
        "language": "eng",
        "pronunciations": [
          {
            "audio": "https://uri-to-audio"
          }
        ]
      },
      {
        "text": "yoruba translation text",
        "language": "yor",
        "pronunciations": [
          {
            "audio": "https://uri-to-audio"
          }
        ]
      }
      // ...
    ]
  }
]
\`\`\`

With a JSON file you can specify the following fields:

* \`source\`: an object that contains it's source \`text\`, \`language\`, and \`pronunciations\`. 
Please ensure the language you select is supported on Sabbi.
* \`translations\`: an array of objects that contain \`source\`-shaped 
objects containing \`text\`, \`language\`, and \`pronunciations\`.

The \`pronunciations\` field is an array that contains objects with a single key \`audio\`. The 
value of \`audio\` is a URI that points to a publicly hosted and available audio file. Typically, 
this audio file can be hosted on AWS or GCP.

**Note**: Ensure that you have specified your sentence language. Otherwise, 
you will not be able to import your sentence data into your project.

**Note**: Ensure that your text fields are **not** empty. Otherwise, 
you will receive an error message.

#### Step 3: Upload your sentences
Click on the Upload sentences button and wait for all your sentences to be uploaded.

**Do not** leave this page while your sentences are uploading.

You can see the status of all your uploaded sentences below the upload sentence button.`,
  },
  [ImportOptions.CSV]: {
    value: ImportOptions.CSV,
    label: 'CSV',
    icon: <LuFileSpreadsheet />,
    markdown: `
## CSV
CSV files allows you to import data rich sentences allowing your team to get started even faster.

### Setup guide
#### Step 1: Select a CSV file
Click on the file picker to select a CSV file that includes sentence data.

**JSON file example:**
\`\`\`csv
source_text,source_language,translation_text,translation_language
first sentence,ibo,first sentence translated,eng
second sentence,ibo,second sentence translated,eng
\`\`\`

With a JSON file you can specify the following fields:

* \`source_text\`: source text of your sentence
* \`source_language\`: language of your source text
* \`translation_text\`: translated text of your source text
* \`translation_language\`: language of your translated text 

Please ensure the language you select is supported on Sabbi.

**Note**: Ensure that you have specified your sentence language. Otherwise, 
you will not be able to import your sentence data into your project.

**Note**: Ensure that your text fields are **not** empty. Otherwise, 
you will receive an error message.

**Note**: Unlike JSON file, CSV files are unable to support multiple translations 
for the same source text. If you would like to import multiple translations for 
a given sentence, please use JSON files.

#### Step 3: Upload your sentences
Click on the Upload sentences button and wait for all your sentences to be uploaded.

**Do not** leave this page while your sentences are uploading.

You can see the status of all your uploaded sentences below the upload sentence button.`,
  },
};
