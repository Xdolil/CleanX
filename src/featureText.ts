import type { Language } from './i18n'

const en = {
  explore:'Explore every tool', homeIntro:'Open any workspace from here. Scans still start only when you request them.',
  open:'Open', overviewHint:'Drive measurements and AI activity', inventoryHint:'Installed tools and application data',
  modelsHint:'Individual models and duplicate checks', cleanupHint:'Windows cleanup and AI leftovers',
  vaultHint:'Restore, purge and audit history', hubHint:'Plan model migration',
  residueTitle:'AI leftovers', residueDesc:'Known cache and log folders for Claude, Codex and OpenCode. Scan and inspect each one before moving it to quarantine.',
  residueCount:'AI leftover locations', scanResidues:'Scan AI leftovers', manageModel:'Review deletion',
  commands:'Suggested commands', commandNote:'Examples only. The app does not run these commands. Check the exact path and backups first.',
  copy:'Copy command', copied:'Command copied', purge:'Purge permanently', purgeWarning:'This deletes the quarantined item and frees its space. It cannot be restored.',
  purgePhrase:'Type the exact phrase to purge:', purged:'Quarantine item purged.', modelCommand:'Delete with a terminal',
  residueLimit:'Configuration, credentials, sessions and projects are not treated as disposable cache. Inspect them in AI tools.',
} as const
export type FeatureKey = keyof typeof en
const fr: Record<FeatureKey,string> = {
  explore:'Explorer tous les outils',homeIntro:'Ouvrez chaque module depuis cet accueil. Les scans restent déclenchés uniquement par vous.',
  open:'Ouvrir',overviewHint:'Mesures des disques et activité IA',inventoryHint:'Outils installés et données des applications',
  modelsHint:'Modèles individuels et doublons',cleanupHint:'Nettoyage Windows et résidus IA',
  vaultHint:'Restaurer, purger et consulter le journal',hubHint:'Planifier la migration des modèles',
  residueTitle:'Résidus IA',residueDesc:'Caches et journaux connus de Claude, Codex et OpenCode. Analysez et inspectez chaque dossier avant quarantaine.',
  residueCount:'Emplacements de résidus IA',scanResidues:'Analyser les résidus IA',manageModel:'Vérifier la suppression',
  commands:'Commandes proposées',commandNote:'Exemples seulement. L’application ne les exécute pas. Vérifiez le chemin exact et les sauvegardes.',
  copy:'Copier la commande',copied:'Commande copiée',purge:'Purger définitivement',purgeWarning:'Supprime cet élément de la quarantaine et libère son espace. Aucune restauration possible.',
  purgePhrase:'Saisir la phrase exacte pour purger :',purged:'Élément de quarantaine purgé.',modelCommand:'Supprimer via un terminal',
  residueLimit:'Configurations, identifiants, sessions et projets ne sont pas des caches jetables. Inspectez-les dans Outils IA.',
}
const nl: Record<FeatureKey,string> = {
  explore:'Alle tools verkennen',homeIntro:'Open elke module vanaf dit startscherm. Scans starten alleen op uw verzoek.',
  open:'Openen',overviewHint:'Schijfmetingen en AI-activiteit',inventoryHint:'Geïnstalleerde tools en appgegevens',
  modelsHint:'Afzonderlijke modellen en duplicaten',cleanupHint:'Windows-opruiming en AI-resten',
  vaultHint:'Herstellen, definitief wissen en logboek',hubHint:'Modelmigratie plannen',
  residueTitle:'AI-resten',residueDesc:'Bekende cache- en logmappen van Claude, Codex en OpenCode. Scan en controleer elke map voor quarantaine.',
  residueCount:'Locaties met AI-resten',scanResidues:'AI-resten scannen',manageModel:'Verwijdering controleren',
  commands:'Voorgestelde opdrachten',commandNote:'Alleen voorbeelden. De app voert ze niet uit. Controleer pad en back-ups.',
  copy:'Opdracht kopiëren',copied:'Opdracht gekopieerd',purge:'Definitief wissen',purgeWarning:'Verwijdert dit quarantaine-item en maakt ruimte vrij. Herstel is onmogelijk.',
  purgePhrase:'Typ de exacte tekst om te wissen:',purged:'Quarantaine-item gewist.',modelCommand:'Verwijderen via terminal',
  residueLimit:'Configuratie, aanmeldgegevens, sessies en projecten zijn geen wegwerpcache. Bekijk ze onder AI-tools.',
}
const de: Record<FeatureKey,string> = {
  explore:'Alle Werkzeuge öffnen',homeIntro:'Jedes Modul von hier öffnen. Scans starten weiterhin nur auf Anforderung.',
  open:'Öffnen',overviewHint:'Laufwerksdaten und KI-Aktivität',inventoryHint:'Installierte Werkzeuge und App-Daten',
  modelsHint:'Einzelne Modelle und Duplikate',cleanupHint:'Windows-Bereinigung und KI-Reste',
  vaultHint:'Wiederherstellen, löschen und Protokoll',hubHint:'Modellmigration planen',
  residueTitle:'KI-Reste',residueDesc:'Bekannte Cache- und Log-Ordner von Claude, Codex und OpenCode. Jeden Ordner vor Quarantäne prüfen.',
  residueCount:'KI-Rest-Standorte',scanResidues:'KI-Reste scannen',manageModel:'Löschen prüfen',
  commands:'Vorgeschlagene Befehle',commandNote:'Nur Beispiele. Die App führt sie nicht aus. Pfad und Sicherungen prüfen.',
  copy:'Befehl kopieren',copied:'Befehl kopiert',purge:'Endgültig löschen',purgeWarning:'Löscht diesen Quarantäne-Eintrag und gibt Speicher frei. Keine Wiederherstellung.',
  purgePhrase:'Zum Löschen exakt eingeben:',purged:'Quarantäne-Eintrag gelöscht.',modelCommand:'Im Terminal löschen',
  residueLimit:'Konfiguration, Zugangsdaten, Sitzungen und Projekte sind kein Wegwerf-Cache. Unter KI-Werkzeuge prüfen.',
}
const es: Record<FeatureKey,string> = {
  explore:'Explorar todas las herramientas',homeIntro:'Abre cualquier módulo desde aquí. Los análisis solo empiezan cuando lo pides.',
  open:'Abrir',overviewHint:'Discos y actividad IA',inventoryHint:'Herramientas instaladas y datos de apps',
  modelsHint:'Modelos individuales y duplicados',cleanupHint:'Limpieza Windows y restos IA',
  vaultHint:'Restaurar, purgar y ver registro',hubHint:'Planificar migración de modelos',
  residueTitle:'Restos IA',residueDesc:'Carpetas conocidas de caché y registros de Claude, Codex y OpenCode. Analiza y revisa cada carpeta antes de cuarentena.',
  residueCount:'Ubicaciones de restos IA',scanResidues:'Analizar restos IA',manageModel:'Revisar eliminación',
  commands:'Comandos sugeridos',commandNote:'Solo ejemplos. La app no los ejecuta. Comprueba ruta y copias de seguridad.',
  copy:'Copiar comando',copied:'Comando copiado',purge:'Purgar definitivamente',purgeWarning:'Elimina el elemento en cuarentena y libera espacio. No se puede restaurar.',
  purgePhrase:'Escribe la frase exacta para purgar:',purged:'Elemento de cuarentena purgado.',modelCommand:'Eliminar con terminal',
  residueLimit:'Configuración, credenciales, sesiones y proyectos no son caché desechable. Revísalos en Herramientas IA.',
}
const dictionary: Record<Language,Record<FeatureKey,string>> = { en,fr,nl,de,es }
export const ft = (language:Language,key:FeatureKey) => dictionary[language][key]
