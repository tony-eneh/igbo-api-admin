import Collection from 'src/shared/constants/Collection';

const CollectionToDbCollectionMap: { [key in Collection]: string } = {
  [Collection.UNSPECIFIED]: 'Unspecified',
  [Collection.WORDS]: 'Word',
  [Collection.EXAMPLES]: 'Example',
  [Collection.CORPORA]: 'Corpus',
  [Collection.WORD_SUGGESTIONS]: 'WordSuggestion',
  [Collection.EXAMPLE_SUGGESTIONS]: 'ExampleSuggestion',
  [Collection.EXAMPLE_TRANSCRIPTION_FEEDBACKS]: 'ExampleTranscriptionFeedback',
  [Collection.CORPUS_SUGGESTIONS]: 'CorpusSuggestion',
  [Collection.USERS]: 'User',
  [Collection.USER_PROJECT_PERMISSIONS]: 'UserProjectPermission',
  [Collection.POLLS]: 'Poll',
  [Collection.NOTIFICATIONS]: 'Notification',
  [Collection.NSIBIDI_CHARACTERS]: 'NsibidiCharacter',
  [Collection.DATA_DUMP]: 'DataDump',
  [Collection.LEADERBOARDS]: 'Leaderboard',
  [Collection.TEXT_IMAGES]: 'TextImage',
  [Collection.STATS]: 'Stat',
  [Collection.PROJECTS]: 'Project',
  [Collection.INVITES]: 'Invite',
  [Collection.BILLING_ACCOUNTS]: 'BillingAccount',
  [Collection.REPORTS]: 'Report',
  [Collection.VIEWABLE_SECTIONS]: 'ViewableSection',
  [Collection.VIEWABLE_SECTION_ENTITIES]: 'ViewableSectionEntity',
};

export default CollectionToDbCollectionMap;
