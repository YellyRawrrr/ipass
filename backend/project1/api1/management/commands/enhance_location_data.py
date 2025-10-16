from django.core.management.base import BaseCommand
from api1.models import Region, Province, City, Barangay

class Command(BaseCommand):
    help = 'Enhance existing location data with additional provinces and cities'

    def handle(self, *args, **options):
        self.stdout.write('Enhancing location data...')
        
        try:
            # Get existing regions
            regions = {r.name: r for r in Region.objects.all()}
            
            # Add more provinces for each region
            additional_provinces = {
                'Region I (Ilocos Region)': [
                    'Ilocos Norte', 'Ilocos Sur', 'La Union', 'Pangasinan'
                ],
                'Region II (Cagayan Valley)': [
                    'Batanes', 'Cagayan', 'Isabela', 'Nueva Vizcaya', 'Quirino'
                ],
                'Region III (Central Luzon)': [
                    'Bataan', 'Bulacan', 'Nueva Ecija', 'Pampanga', 'Tarlac', 'Zambales', 'Aurora'
                ],
                'Region IV-A (CALABARZON)': [
                    'Batangas', 'Cavite', 'Laguna', 'Quezon', 'Rizal'
                ],
                'MIMAROPA Region': [
                    'Marinduque', 'Occidental Mindoro', 'Oriental Mindoro', 'Palawan', 'Romblon'
                ],
                'Region V (Bicol Region)': [
                    'Albay', 'Camarines Norte', 'Camarines Sur', 'Catanduanes', 'Masbate', 'Sorsogon'
                ],
                'Region VI (Western Visayas)': [
                    'Aklan', 'Antique', 'Capiz', 'Guimaras', 'Iloilo', 'Negros Occidental'
                ],
                'Region VII (Central Visayas)': [
                    'Bohol', 'Cebu', 'Negros Oriental', 'Siquijor'
                ],
                'Region VIII (Eastern Visayas)': [
                    'Biliran', 'Eastern Samar', 'Leyte', 'Northern Samar', 'Samar', 'Southern Leyte'
                ],
                'Region IX (Zamboanga Peninsula)': [
                    'Zamboanga del Norte', 'Zamboanga del Sur', 'Zamboanga Sibugay'
                ],
                'Region X (Northern Mindanao)': [
                    'Bukidnon', 'Camiguin', 'Lanao del Norte', 'Misamis Occidental', 'Misamis Oriental'
                ],
                'Region XI (Davao Region)': [
                    'Compostela Valley', 'Davao del Norte', 'Davao del Sur', 'Davao Occidental', 'Davao Oriental'
                ],
                'Region XII (SOCCSKSARGEN)': [
                    'Cotabato', 'Sarangani', 'South Cotabato', 'Sultan Kudarat'
                ],
                'Region XIII (Caraga)': [
                    'Agusan del Norte', 'Agusan del Sur', 'Dinagat Islands', 'Surigao del Norte', 'Surigao del Sur'
                ],
                'Bangsamoro Autonomous Region In Muslim Mindanao (BARMM)': [
                    'Basilan', 'Lanao del Sur', 'Maguindanao', 'Sulu', 'Tawi-Tawi'
                ]
            }
            
            # Add provinces
            for region_name, province_names in additional_provinces.items():
                region = regions.get(region_name)
                if region:
                    for i, province_name in enumerate(province_names, 1):
                        province_code = f"{i:02d}"
                        province, created = Province.objects.get_or_create(
                            name=province_name,
                            defaults={
                                'province_code': province_code,
                                'region': region
                            }
                        )
                        if created:
                            self.stdout.write(f'Created province: {province.name}')

            # Add some major cities for each province
            major_cities = {
                'Metro Manila': [
                    'Manila', 'Quezon City', 'Caloocan', 'Las Piñas', 'Makati', 'Malabon', 'Mandaluyong',
                    'Marikina', 'Muntinlupa', 'Navotas', 'Parañaque', 'Pasay', 'Pasig', 'Pateros',
                    'San Juan', 'Taguig', 'Valenzuela'
                ],
                'Cebu': [
                    'Cebu City', 'Lapu-Lapu City', 'Mandaue City', 'Talisay City', 'Toledo City'
                ],
                'Davao del Sur': [
                    'Davao City', 'Digos City'
                ],
                'Laguna': [
                    'Calamba City', 'San Pablo City', 'Santa Rosa City', 'Biñan City'
                ],
                'Cavite': [
                    'Bacoor City', 'Cavite City', 'Dasmariñas City', 'Imus City', 'Tagaytay City'
                ],
                'Batangas': [
                    'Batangas City', 'Lipa City', 'Tanauan City'
                ]
            }
            
            # Add cities
            for province_name, city_names in major_cities.items():
                try:
                    province = Province.objects.get(name=province_name)
                    for i, city_name in enumerate(city_names, 1):
                        city_code = f"{i:03d}"
                        city, created = City.objects.get_or_create(
                            name=city_name,
                            defaults={
                                'city_code': city_code,
                                'province': province,
                                'is_capital': i == 1  # First city is capital
                            }
                        )
                        if created:
                            self.stdout.write(f'Created city: {city.name}')
                except Province.DoesNotExist:
                    self.stdout.write(f'Province not found: {province_name}')

            self.stdout.write(
                self.style.SUCCESS(
                    f'Enhanced location data! '
                    f'Total: {Region.objects.count()} regions, '
                    f'{Province.objects.count()} provinces, '
                    f'{City.objects.count()} cities/municipalities, '
                    f'{Barangay.objects.count()} barangays.'
                )
            )

        except Exception as e:
            self.stdout.write(
                self.style.ERROR(f'Error enhancing location data: {str(e)}')
            )
            raise
