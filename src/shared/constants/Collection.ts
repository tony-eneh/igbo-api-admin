/* Main list of all collections available in the platform */
enum Collection {
  UNSPECIFIED = 'unspecified',
  WORDS = 'words',
  EXAMPLES = 'examples',
  CORPORA = 'corpora',
  WORD_SUGGESTIONS = 'wordSuggestions',
  EXAMPLE_SUGGESTIONS = 'exampleSuggestions',
  EXAMPLE_TRANSCRIPTION_FEEDBACKS = 'exampleTranscriptionFeedbacks',
  CORPUS_SUGGESTIONS = 'corpusSuggestions',
  USERS = 'users',
  USER_PROJECT_PERMISSIONS = 'userProjectPermissions',
  POLLS = 'polls',
  NOTIFICATIONS = 'notifications',
  NSIBIDI_CHARACTERS = 'nsibidiCharacters',
  DATA_DUMP = 'dataDump',
  LEADERBOARDS = 'leaderboards',
  TEXT_IMAGES = 'textImages',
  STATS = 'stats',
  PROJECTS = 'projects',
  INVITES = 'invites',
  BILLING_ACCOUNTS = 'billingAccounts',
  REPORTS = 'reports',
  VIEWABLE_SECTIONS = 'viewableSections',
  RELATIONAL_DATA_SOURCES = 'relationalDataSources',
  OBJECT_DATA_SOURCES = 'objectDataSources',
}

export default Collection;
