// Configuration MATCHIQ. NE JAMAIS mettre de clé secrète ici (service_role Supabase, etc.).
window.MQ_CONFIG={
  // Supabase : renseigner l'URL du projet et la clé "anon" publique (protégée par les règles RLS).
  supabase:{url:'https://zqinwwenmdzhsvtzvizg.supabase.co',anonKey:'sb_publishable_Qgm3iQ0_bbxRv4ZSTeHpmA_M54Fdhjc'},
  // AdMob : laisser vide tant que le compte AdMob n'est pas créé. Ne jamais utiliser de vraies pubs pour tester.
  admob:{testMode:true,android:{appId:'',banner:'',interstitial:'',rewarded:''}}
};
