import { initializeDatabase, medicineQueries, storeQueries } from '@/lib/database';
import medicinesData from '../../data/medicines.json';
import storesData from '../../data/stores.json';

export function seedDatabase() {
  console.log('Initializing database...');
  initializeDatabase();
  
  console.log('Seeding medicines...');
  medicinesData.forEach((medicine) => {
    try {
      medicineQueries.insert.run(
        medicine.brand_name,
        medicine.generic_name,
        medicine.strength,
        medicine.form,
        medicine.jan_aushadhi_price,
        medicine.sample_branded_price,
        JSON.stringify(medicine.sources),
        medicine.notes,
        JSON.stringify(medicine.interactions || [])
      );
    } catch (error) {
      console.log(`Medicine ${medicine.brand_name} already exists, skipping...`);
    }
  });
  
  console.log('Seeding stores...');
  storesData.forEach((store) => {
    try {
      storeQueries.insert.run(
        store.name,
        store.address,
        store.latitude,
        store.longitude,
        store.phone,
        store.type,
        JSON.stringify(store.stock || [])
      );
    } catch (error) {
      console.log(`Store ${store.name} already exists, skipping...`);
    }
  });
  
  console.log('Database seeded successfully!');
}

// Run seeding if this file is executed directly
if (require.main === module) {
  seedDatabase();
}