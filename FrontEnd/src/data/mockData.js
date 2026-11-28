export const restaurant = {
  name: 'Café Jasmin',
  category: 'Café & salon de thé',
  address: 'Avenue Habib Bourguiba, Tunis',
  phone: '+216 71 234 567',
  hours: 'Tous les jours · 08:00 – 23:00',
  slug: 'cafe-jasmin',
};

export const categoriesSeed = [
  { id: 'cat-1', name: 'Entrées', description: 'Pour commencer en douceur', order: 1 },
  { id: 'cat-2', name: 'Plats', description: 'Les incontournables de la maison', order: 2 },
  { id: 'cat-3', name: 'Boissons', description: 'Fraîches et faites maison', order: 3 },
  { id: 'cat-4', name: 'Desserts', description: 'La touche sucrée', order: 4 },
];

export const productsSeed = [
  { id: 'prod-1', name: 'Brik à l’œuf', category: 'Entrées', price: 8.5, available: true, image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDzSPIfUidElZvulV_sOUA17kL6gzXIDpNBPWK5bdv7Wrwo_xXr_0VMrq56uRpNSPy598EEHE-aRGoBfJN3AoNMFIsAwo4kIc1-BgIYaQdOuscvZCb4g2rkadLqY1Gon9x9Xj5H9p_7-iGuG1s3nvxJ9iQfPAyGfxItqzBxxTmUEdtIjTSvITlqyUy7l-II98T7HOUV99JDSavbRZTABF3givWroL9U7Txv7vokmVE' },
  { id: 'prod-2', name: 'Couscous du chef', category: 'Plats', price: 26, available: true, image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBNq44aJm1mvsXUzbsMtCrJWo9fgRFLtvP8hBQppPu-o5ZrlJpLo5hz66h13_T65LbiVhYgSV6g_r86X4ENb6th9q5CDqKOXIKqDN-dYEYV7zbt1w-G7lGDDseV6P0N6NLKiTavsa9jOPHfWbJipoaWVytBSJgG_OFpnt5W-TGxJULysADkrbfznii4d6VKHUGilD-pOCIvwjTrVFDlsAIFViJs801eGDWjUuSLE78' },
  { id: 'prod-3', name: 'Thé à la menthe', category: 'Boissons', price: 4.5, available: true, image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDGj365C1Cc2e4pEG0WBvD0ZUUEl6ka_yj9RYDdkEtQj1N0G304Y_Ou8_YWR79-I13M1LzeBhe4OOMHdjt0BN54-mQSSq5GQjuJOFJk6xwpaKv2A-fCJ2s2jY8sJ8D2LzwbmIB0uPukWLJ0B9kAZL-2XglGgr2M1XRX6g6KaMuF3ouONM4aZPqKUP__taPBwT1Mj_AiEsjNFwgjmmf8ZKEnoFUcVYixkQpyU4GOKnw' },
  { id: 'prod-4', name: 'Fondant au chocolat', category: 'Desserts', price: 9, available: false, image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBNq44aJm1mvsXUzbsMtCrJWo9fgRFLtvP8hBQppPu-o5ZrlJpLo5hz66h13_T65LbiVhYgSV6g_r86X4ENb6th9q5CDqKOXIKqDN-dYEYV7zbt1w-G7lGDDseV6P0N6NLKiTavsa9jOPHfWbJipoaWVytBSJgG_OFpnt5W-TGxJULysADkrbfznii4d6VKHUGilD-pOCIvwjTrVFDlsAIFViJs801eGDWjUuSLE78' },
  { id: 'prod-5', name: 'Salade mechouia', category: 'Entrées', price: 12, available: true, image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDzSPIfUidElZvulV_sOUA17kL6gzXIDpNBPWK5bdv7Wrwo_xXr_0VMrq56uRpNSPy598EEHE-aRGoBfJN3AoNMFIsAwo4kIc1-BgIYaQdOuscvZCb4g2rkadLqY1Gon9x9Xj5H9p_7-iGuG1s3nvxJ9iQfPAyGfxItqzBxxTmUEdtIjTSvITlqyUy7l-II98T7HOUV99JDSavbRZTABF3givWroL9U7Txv7vokmVE' },
  { id: 'prod-6', name: 'Citronnade maison', category: 'Boissons', price: 6, available: true, image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDGj365C1Cc2e4pEG0WBvD0ZUUEl6ka_yj9RYDdkEtQj1N0G304Y_Ou8_YWR79-I13M1LzeBhe4OOMHdjt0BN54-mQSSq5GQjuJOFJk6xwpaKv2A-fCJ2s2jY8sJ8D2LzwbmIB0uPukWLJ0B9kAZL-2XglGgr2M1XRX6g6KaMuF3ouONM4aZPqKUP__taPBwT1Mj_AiEsjNFwgjmmf8ZKEnoFUcVYixkQpyU4GOKnw' },
];

export const tablesSeed = [
  { id: 'table-1', number: '01', area: 'Terrasse', status: 'Occupée', guests: 3 },
  { id: 'table-2', number: '02', area: 'Terrasse', status: 'Libre', guests: 0 },
  { id: 'table-3', number: '03', area: 'Salle', status: 'Occupée', guests: 2 },
  { id: 'table-4', number: '04', area: 'Salle', status: 'Libre', guests: 0 },
  { id: 'table-5', number: '05', area: 'Salle', status: 'Réservée', guests: 4 },
  { id: 'table-6', number: '06', area: 'Terrasse', status: 'Libre', guests: 0 },
];

export const ordersSeed = [
  { id: 'CM-1048', table: 'Table 04', customer: 'Commande à table', items: '2 × Thé à la menthe, 1 × Brik', total: 17.5, status: 'À préparer', time: '12:42' },
  { id: 'CM-1047', table: 'Table 02', customer: 'Commande à table', items: '1 × Couscous du chef', total: 26, status: 'En préparation', time: '12:36' },
  { id: 'CM-1046', table: 'Table 08', customer: 'Commande à table', items: '2 × Citronnade, 2 × Fondant', total: 30, status: 'Prête', time: '12:29' },
  { id: 'CM-1045', table: 'Table 01', customer: 'Commande à table', items: '1 × Salade mechouia', total: 12, status: 'Servie', time: '12:20' },
];

export const usersSeed = [
  { id: 'usr-1', name: 'Amira Ben Salem', email: 'amira@cafejasmin.tn', role: 'Gérante', status: 'Actif', establishment: 'Café Jasmin' },
  { id: 'usr-2', name: 'Youssef Trabelsi', email: 'youssef@cafejasmin.tn', role: 'Serveur', status: 'Actif', establishment: 'Café Jasmin' },
  { id: 'usr-3', name: 'Leila Gharbi', email: 'leila@dar-el-bahr.tn', role: 'Gérante', status: 'En attente', establishment: 'Dar El Bahr' },
  { id: 'usr-4', name: 'Sami Khelifi', email: 'sami@cafe-roma.tn', role: 'Gérant', status: 'Suspendu', establishment: 'Café Roma' },
];

export const establishmentsSeed = [
  { id: 'est-1', name: 'Café Jasmin', city: 'Tunis', type: 'Café', plan: 'Pro', status: 'Actif' },
  { id: 'est-2', name: 'Dar El Bahr', city: 'Sousse', type: 'Restaurant', plan: 'Essentiel', status: 'Actif' },
  { id: 'est-3', name: 'Café Roma', city: 'Sfax', type: 'Salon de thé', plan: 'Pro', status: 'En attente' },
];

export const plansSeed = [
  { id: 'plan-1', name: 'Essentiel', price: 29, cadence: 'mois', establishments: 86, status: 'Actif' },
  { id: 'plan-2', name: 'Pro', price: 59, cadence: 'mois', establishments: 42, status: 'Actif' },
  { id: 'plan-3', name: 'Premium Franchise', price: 99, cadence: 'mois', establishments: 8, status: 'Actif' },
];

export const teamSeed = [
  { id: 'team-1', name: 'Youssef Trabelsi', email: 'youssef@cafejasmin.tn', role: 'Serveur', status: 'Actif' },
  { id: 'team-2', name: 'Sarra Mansour', email: 'sarra@cafejasmin.tn', role: 'Serveuse', status: 'Actif' },
];

export const formatPrice = (amount) => `${Number(amount).toFixed(Number(amount) % 1 ? 2 : 0)} DT`;
