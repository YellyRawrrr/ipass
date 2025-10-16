from django.core.management.base import BaseCommand
from api1.models import Region, Province, City, Barangay

class Command(BaseCommand):
    help = 'Populate complete Philippines location data'

    def handle(self, *args, **options):
        self.stdout.write('Starting to populate Philippines location data...')
        
        # Clear existing data
        self.stdout.write('Clearing existing location data...')
        Barangay.objects.all().delete()
        City.objects.all().delete()
        Province.objects.all().delete()
        Region.objects.all().delete()

        # Complete Philippines Regions
        regions_data = [
            {'name': 'National Capital Region', 'region_code': 'NCR'},
            {'name': 'Region I - Ilocos Region', 'region_code': 'R01'},
            {'name': 'Region II - Cagayan Valley', 'region_code': 'R02'},
            {'name': 'Region III - Central Luzon', 'region_code': 'R03'},
            {'name': 'Region IV-A - CALABARZON', 'region_code': 'R04A'},
            {'name': 'Region IV-B - MIMAROPA', 'region_code': 'R04B'},
            {'name': 'Region V - Bicol Region', 'region_code': 'R05'},
            {'name': 'Region VI - Western Visayas', 'region_code': 'R06'},
            {'name': 'Region VII - Central Visayas', 'region_code': 'R07'},
            {'name': 'Region VIII - Eastern Visayas', 'region_code': 'R08'},
            {'name': 'Region IX - Zamboanga Peninsula', 'region_code': 'R09'},
            {'name': 'Region X - Northern Mindanao', 'region_code': 'R10'},
            {'name': 'Region XI - Davao Region', 'region_code': 'R11'},
            {'name': 'Region XII - SOCCSKSARGEN', 'region_code': 'R12'},
            {'name': 'Region XIII - Caraga', 'region_code': 'R13'},
            {'name': 'Cordillera Administrative Region', 'region_code': 'CAR'},
            {'name': 'Bangsamoro Autonomous Region in Muslim Mindanao', 'region_code': 'BARMM'},
        ]

        # Create regions
        regions = {}
        for region_data in regions_data:
            region, created = Region.objects.get_or_create(
                region_code=region_data['region_code'],
                defaults={'name': region_data['name']}
            )
            regions[region_data['region_code']] = region
            if created:
                self.stdout.write(f'Created region: {region.name}')

        # Complete Philippines Provinces
        provinces_data = [
            # NCR
            {'name': 'Metro Manila', 'province_code': 'MM', 'region_code': 'NCR'},
            
            # Region I - Ilocos Region
            {'name': 'Ilocos Norte', 'province_code': 'IN', 'region_code': 'R01'},
            {'name': 'Ilocos Sur', 'province_code': 'IS', 'region_code': 'R01'},
            {'name': 'La Union', 'province_code': 'LU', 'region_code': 'R01'},
            {'name': 'Pangasinan', 'province_code': 'PN', 'region_code': 'R01'},
            
            # Region II - Cagayan Valley
            {'name': 'Batanes', 'province_code': 'BT', 'region_code': 'R02'},
            {'name': 'Cagayan', 'province_code': 'CG', 'region_code': 'R02'},
            {'name': 'Isabela', 'province_code': 'IS', 'region_code': 'R02'},
            {'name': 'Nueva Vizcaya', 'province_code': 'NV', 'region_code': 'R02'},
            {'name': 'Quirino', 'province_code': 'QR', 'region_code': 'R02'},
            
            # Region III - Central Luzon
            {'name': 'Aurora', 'province_code': 'AU', 'region_code': 'R03'},
            {'name': 'Bataan', 'province_code': 'BT', 'region_code': 'R03'},
            {'name': 'Bulacan', 'province_code': 'BL', 'region_code': 'R03'},
            {'name': 'Nueva Ecija', 'province_code': 'NE', 'region_code': 'R03'},
            {'name': 'Pampanga', 'province_code': 'PM', 'region_code': 'R03'},
            {'name': 'Tarlac', 'province_code': 'TR', 'region_code': 'R03'},
            {'name': 'Zambales', 'province_code': 'ZM', 'region_code': 'R03'},
            
            # Region IV-A - CALABARZON
            {'name': 'Batangas', 'province_code': 'BT', 'region_code': 'R04A'},
            {'name': 'Cavite', 'province_code': 'CV', 'region_code': 'R04A'},
            {'name': 'Laguna', 'province_code': 'LG', 'region_code': 'R04A'},
            {'name': 'Quezon', 'province_code': 'QZ', 'region_code': 'R04A'},
            {'name': 'Rizal', 'province_code': 'RZ', 'region_code': 'R04A'},
            
            # Region IV-B - MIMAROPA
            {'name': 'Marinduque', 'province_code': 'MR', 'region_code': 'R04B'},
            {'name': 'Occidental Mindoro', 'province_code': 'OM', 'region_code': 'R04B'},
            {'name': 'Oriental Mindoro', 'province_code': 'OM', 'region_code': 'R04B'},
            {'name': 'Palawan', 'province_code': 'PL', 'region_code': 'R04B'},
            {'name': 'Romblon', 'province_code': 'RM', 'region_code': 'R04B'},
            
            # Region V - Bicol Region
            {'name': 'Albay', 'province_code': 'AL', 'region_code': 'R05'},
            {'name': 'Camarines Norte', 'province_code': 'CN', 'region_code': 'R05'},
            {'name': 'Camarines Sur', 'province_code': 'CS', 'region_code': 'R05'},
            {'name': 'Catanduanes', 'province_code': 'CT', 'region_code': 'R05'},
            {'name': 'Masbate', 'province_code': 'MB', 'region_code': 'R05'},
            {'name': 'Sorsogon', 'province_code': 'SG', 'region_code': 'R05'},
            
            # Region VI - Western Visayas
            {'name': 'Aklan', 'province_code': 'AK', 'region_code': 'R06'},
            {'name': 'Antique', 'province_code': 'AN', 'region_code': 'R06'},
            {'name': 'Capiz', 'province_code': 'CP', 'region_code': 'R06'},
            {'name': 'Guimaras', 'province_code': 'GM', 'region_code': 'R06'},
            {'name': 'Iloilo', 'province_code': 'IL', 'region_code': 'R06'},
            {'name': 'Negros Occidental', 'province_code': 'NO', 'region_code': 'R06'},
            
            # Region VII - Central Visayas
            {'name': 'Bohol', 'province_code': 'BH', 'region_code': 'R07'},
            {'name': 'Cebu', 'province_code': 'CB', 'region_code': 'R07'},
            {'name': 'Negros Oriental', 'province_code': 'NR', 'region_code': 'R07'},
            {'name': 'Siquijor', 'province_code': 'SQ', 'region_code': 'R07'},
            
            # Region VIII - Eastern Visayas
            {'name': 'Biliran', 'province_code': 'BL', 'region_code': 'R08'},
            {'name': 'Eastern Samar', 'province_code': 'ES', 'region_code': 'R08'},
            {'name': 'Leyte', 'province_code': 'LY', 'region_code': 'R08'},
            {'name': 'Northern Samar', 'province_code': 'NS', 'region_code': 'R08'},
            {'name': 'Samar', 'province_code': 'SM', 'region_code': 'R08'},
            {'name': 'Southern Leyte', 'province_code': 'SL', 'region_code': 'R08'},
            
            # Region IX - Zamboanga Peninsula
            {'name': 'Zamboanga del Norte', 'province_code': 'ZN', 'region_code': 'R09'},
            {'name': 'Zamboanga del Sur', 'province_code': 'ZS', 'region_code': 'R09'},
            {'name': 'Zamboanga Sibugay', 'province_code': 'ZB', 'region_code': 'R09'},
            
            # Region X - Northern Mindanao
            {'name': 'Bukidnon', 'province_code': 'BK', 'region_code': 'R10'},
            {'name': 'Camiguin', 'province_code': 'CM', 'region_code': 'R10'},
            {'name': 'Lanao del Norte', 'province_code': 'LN', 'region_code': 'R10'},
            {'name': 'Misamis Occidental', 'province_code': 'MO', 'region_code': 'R10'},
            {'name': 'Misamis Oriental', 'province_code': 'MR', 'region_code': 'R10'},
            
            # Region XI - Davao Region
            {'name': 'Davao del Norte', 'province_code': 'DN', 'region_code': 'R11'},
            {'name': 'Davao del Sur', 'province_code': 'DS', 'region_code': 'R11'},
            {'name': 'Davao Occidental', 'province_code': 'DO', 'region_code': 'R11'},
            {'name': 'Davao Oriental', 'province_code': 'DR', 'region_code': 'R11'},
            
            # Region XII - SOCCSKSARGEN
            {'name': 'Cotabato', 'province_code': 'CT', 'region_code': 'R12'},
            {'name': 'Sarangani', 'province_code': 'SG', 'region_code': 'R12'},
            {'name': 'South Cotabato', 'province_code': 'SC', 'region_code': 'R12'},
            {'name': 'Sultan Kudarat', 'province_code': 'SK', 'region_code': 'R12'},
            
            # Region XIII - Caraga
            {'name': 'Agusan del Norte', 'province_code': 'AN', 'region_code': 'R13'},
            {'name': 'Agusan del Sur', 'province_code': 'AS', 'region_code': 'R13'},
            {'name': 'Dinagat Islands', 'province_code': 'DI', 'region_code': 'R13'},
            {'name': 'Surigao del Norte', 'province_code': 'SN', 'region_code': 'R13'},
            {'name': 'Surigao del Sur', 'province_code': 'SS', 'region_code': 'R13'},
            
            # CAR
            {'name': 'Abra', 'province_code': 'AB', 'region_code': 'CAR'},
            {'name': 'Apayao', 'province_code': 'AP', 'region_code': 'CAR'},
            {'name': 'Benguet', 'province_code': 'BG', 'region_code': 'CAR'},
            {'name': 'Ifugao', 'province_code': 'IF', 'region_code': 'CAR'},
            {'name': 'Kalinga', 'province_code': 'KL', 'region_code': 'CAR'},
            {'name': 'Mountain Province', 'province_code': 'MP', 'region_code': 'CAR'},
            
            # BARMM
            {'name': 'Basilan', 'province_code': 'BS', 'region_code': 'BARMM'},
            {'name': 'Lanao del Sur', 'province_code': 'LS', 'region_code': 'BARMM'},
            {'name': 'Maguindanao', 'province_code': 'MG', 'region_code': 'BARMM'},
            {'name': 'Sulu', 'province_code': 'SU', 'region_code': 'BARMM'},
            {'name': 'Tawi-Tawi', 'province_code': 'TT', 'region_code': 'BARMM'},
        ]

        # Create provinces
        provinces = {}
        for province_data in provinces_data:
            region = regions[province_data['region_code']]
            province, created = Province.objects.get_or_create(
                province_code=province_data['province_code'],
                defaults={
                    'name': province_data['name'],
                    'region': region
                }
            )
            provinces[province_data['province_code']] = province
            if created:
                self.stdout.write(f'Created province: {province.name}')

        # Major Cities and Municipalities (sample of major ones)
        cities_data = [
            # Metro Manila
            {'name': 'Caloocan City', 'city_code': 'CC', 'province_code': 'MM', 'is_capital': False},
            {'name': 'Las Piñas City', 'city_code': 'LP', 'province_code': 'MM', 'is_capital': False},
            {'name': 'Makati City', 'city_code': 'MK', 'province_code': 'MM', 'is_capital': False},
            {'name': 'Malabon City', 'city_code': 'ML', 'province_code': 'MM', 'is_capital': False},
            {'name': 'Mandaluyong City', 'city_code': 'MD', 'province_code': 'MM', 'is_capital': False},
            {'name': 'Manila City', 'city_code': 'MN', 'province_code': 'MM', 'is_capital': True},
            {'name': 'Marikina City', 'city_code': 'MR', 'province_code': 'MM', 'is_capital': False},
            {'name': 'Muntinlupa City', 'city_code': 'MT', 'province_code': 'MM', 'is_capital': False},
            {'name': 'Navotas City', 'city_code': 'NV', 'province_code': 'MM', 'is_capital': False},
            {'name': 'Parañaque City', 'city_code': 'PQ', 'province_code': 'MM', 'is_capital': False},
            {'name': 'Pasay City', 'city_code': 'PS', 'province_code': 'MM', 'is_capital': False},
            {'name': 'Pasig City', 'city_code': 'PG', 'province_code': 'MM', 'is_capital': False},
            {'name': 'Pateros', 'city_code': 'PT', 'province_code': 'MM', 'is_capital': False},
            {'name': 'Quezon City', 'city_code': 'QC', 'province_code': 'MM', 'is_capital': False},
            {'name': 'San Juan City', 'city_code': 'SJ', 'province_code': 'MM', 'is_capital': False},
            {'name': 'Taguig City', 'city_code': 'TG', 'province_code': 'MM', 'is_capital': False},
            {'name': 'Valenzuela City', 'city_code': 'VZ', 'province_code': 'MM', 'is_capital': False},
            
            # Ilocos Norte
            {'name': 'Laoag City', 'city_code': 'LC', 'province_code': 'IN', 'is_capital': True},
            {'name': 'Batac City', 'city_code': 'BC', 'province_code': 'IN', 'is_capital': False},
            {'name': 'Pagudpud', 'city_code': 'PP', 'province_code': 'IN', 'is_capital': False},
            {'name': 'Bangui', 'city_code': 'BG', 'province_code': 'IN', 'is_capital': False},
            {'name': 'Burgos', 'city_code': 'BR', 'province_code': 'IN', 'is_capital': False},
            {'name': 'Dingras', 'city_code': 'DG', 'province_code': 'IN', 'is_capital': False},
            {'name': 'Marcos', 'city_code': 'MC', 'province_code': 'IN', 'is_capital': False},
            {'name': 'Nueva Era', 'city_code': 'NE', 'province_code': 'IN', 'is_capital': False},
            {'name': 'Pasuquin', 'city_code': 'PS', 'province_code': 'IN', 'is_capital': False},
            {'name': 'Piddig', 'city_code': 'PD', 'province_code': 'IN', 'is_capital': False},
            {'name': 'Pinili', 'city_code': 'PL', 'province_code': 'IN', 'is_capital': False},
            {'name': 'San Nicolas', 'city_code': 'SN', 'province_code': 'IN', 'is_capital': False},
            {'name': 'Sarrat', 'city_code': 'SR', 'province_code': 'IN', 'is_capital': False},
            {'name': 'Solsona', 'city_code': 'SL', 'province_code': 'IN', 'is_capital': False},
            {'name': 'Vintar', 'city_code': 'VT', 'province_code': 'IN', 'is_capital': False},
            
            # Ilocos Sur
            {'name': 'Vigan City', 'city_code': 'VG', 'province_code': 'IS', 'is_capital': True},
            {'name': 'Candon City', 'city_code': 'CD', 'province_code': 'IS', 'is_capital': False},
            {'name': 'Alilem', 'city_code': 'AL', 'province_code': 'IS', 'is_capital': False},
            {'name': 'Banayoyo', 'city_code': 'BY', 'province_code': 'IS', 'is_capital': False},
            {'name': 'Bantay', 'city_code': 'BT', 'province_code': 'IS', 'is_capital': False},
            {'name': 'Burgos', 'city_code': 'BR', 'province_code': 'IS', 'is_capital': False},
            {'name': 'Cabugao', 'city_code': 'CB', 'province_code': 'IS', 'is_capital': False},
            {'name': 'Caoayan', 'city_code': 'CA', 'province_code': 'IS', 'is_capital': False},
            {'name': 'Cervantes', 'city_code': 'CV', 'province_code': 'IS', 'is_capital': False},
            {'name': 'Galimuyod', 'city_code': 'GL', 'province_code': 'IS', 'is_capital': False},
            {'name': 'Gregorio del Pilar', 'city_code': 'GP', 'province_code': 'IS', 'is_capital': False},
            {'name': 'Lidlidda', 'city_code': 'LD', 'province_code': 'IS', 'is_capital': False},
            {'name': 'Magsingal', 'city_code': 'MG', 'province_code': 'IS', 'is_capital': False},
            {'name': 'Nagbukel', 'city_code': 'NB', 'province_code': 'IS', 'is_capital': False},
            {'name': 'Narvacan', 'city_code': 'NV', 'province_code': 'IS', 'is_capital': False},
            {'name': 'Quirino', 'city_code': 'QR', 'province_code': 'IS', 'is_capital': False},
            {'name': 'Salcedo', 'city_code': 'SC', 'province_code': 'IS', 'is_capital': False},
            {'name': 'San Emilio', 'city_code': 'SE', 'province_code': 'IS', 'is_capital': False},
            {'name': 'San Esteban', 'city_code': 'ST', 'province_code': 'IS', 'is_capital': False},
            {'name': 'San Ildefonso', 'city_code': 'SI', 'province_code': 'IS', 'is_capital': False},
            {'name': 'San Juan', 'city_code': 'SJ', 'province_code': 'IS', 'is_capital': False},
            {'name': 'San Vicente', 'city_code': 'SV', 'province_code': 'IS', 'is_capital': False},
            {'name': 'Santa', 'city_code': 'ST', 'province_code': 'IS', 'is_capital': False},
            {'name': 'Santa Catalina', 'city_code': 'SC', 'province_code': 'IS', 'is_capital': False},
            {'name': 'Santa Cruz', 'city_code': 'SC', 'province_code': 'IS', 'is_capital': False},
            {'name': 'Santa Lucia', 'city_code': 'SL', 'province_code': 'IS', 'is_capital': False},
            {'name': 'Santa Maria', 'city_code': 'SM', 'province_code': 'IS', 'is_capital': False},
            {'name': 'Santiago', 'city_code': 'SG', 'province_code': 'IS', 'is_capital': False},
            {'name': 'Santo Domingo', 'city_code': 'SD', 'province_code': 'IS', 'is_capital': False},
            {'name': 'Sigay', 'city_code': 'SY', 'province_code': 'IS', 'is_capital': False},
            {'name': 'Sinait', 'city_code': 'SN', 'province_code': 'IS', 'is_capital': False},
            {'name': 'Sugpon', 'city_code': 'SP', 'province_code': 'IS', 'is_capital': False},
            {'name': 'Suyo', 'city_code': 'SY', 'province_code': 'IS', 'is_capital': False},
            {'name': 'Tagudin', 'city_code': 'TG', 'province_code': 'IS', 'is_capital': False},
            
            # La Union
            {'name': 'San Fernando City', 'city_code': 'SF', 'province_code': 'LU', 'is_capital': True},
            {'name': 'Agoo', 'city_code': 'AG', 'province_code': 'LU', 'is_capital': False},
            {'name': 'Aringay', 'city_code': 'AR', 'province_code': 'LU', 'is_capital': False},
            {'name': 'Bacnotan', 'city_code': 'BC', 'province_code': 'LU', 'is_capital': False},
            {'name': 'Bagulin', 'city_code': 'BG', 'province_code': 'LU', 'is_capital': False},
            {'name': 'Balaoan', 'city_code': 'BL', 'province_code': 'LU', 'is_capital': False},
            {'name': 'Bangar', 'city_code': 'BR', 'province_code': 'LU', 'is_capital': False},
            {'name': 'Bauang', 'city_code': 'BU', 'province_code': 'LU', 'is_capital': False},
            {'name': 'Burgos', 'city_code': 'BR', 'province_code': 'LU', 'is_capital': False},
            {'name': 'Caba', 'city_code': 'CB', 'province_code': 'LU', 'is_capital': False},
            {'name': 'Luna', 'city_code': 'LN', 'province_code': 'LU', 'is_capital': False},
            {'name': 'Naguilian', 'city_code': 'NG', 'province_code': 'LU', 'is_capital': False},
            {'name': 'Pugo', 'city_code': 'PG', 'province_code': 'LU', 'is_capital': False},
            {'name': 'Rosario', 'city_code': 'RS', 'province_code': 'LU', 'is_capital': False},
            {'name': 'San Gabriel', 'city_code': 'SG', 'province_code': 'LU', 'is_capital': False},
            {'name': 'San Juan', 'city_code': 'SJ', 'province_code': 'LU', 'is_capital': False},
            {'name': 'Santo Tomas', 'city_code': 'ST', 'province_code': 'LU', 'is_capital': False},
            {'name': 'Santol', 'city_code': 'SL', 'province_code': 'LU', 'is_capital': False},
            {'name': 'Sudipen', 'city_code': 'SD', 'province_code': 'LU', 'is_capital': False},
            {'name': 'Tubao', 'city_code': 'TB', 'province_code': 'LU', 'is_capital': False},
            
            # Pangasinan
            {'name': 'Lingayen', 'city_code': 'LY', 'province_code': 'PN', 'is_capital': True},
            {'name': 'Dagupan City', 'city_code': 'DC', 'province_code': 'PN', 'is_capital': False},
            {'name': 'San Carlos City', 'city_code': 'SC', 'province_code': 'PN', 'is_capital': False},
            {'name': 'Urdaneta City', 'city_code': 'UC', 'province_code': 'PN', 'is_capital': False},
            {'name': 'Alaminos City', 'city_code': 'AC', 'province_code': 'PN', 'is_capital': False},
            {'name': 'Alcala', 'city_code': 'AL', 'province_code': 'PN', 'is_capital': False},
            {'name': 'Anda', 'city_code': 'AN', 'province_code': 'PN', 'is_capital': False},
            {'name': 'Asingan', 'city_code': 'AS', 'province_code': 'PN', 'is_capital': False},
            {'name': 'Balungao', 'city_code': 'BL', 'province_code': 'PN', 'is_capital': False},
            {'name': 'Bani', 'city_code': 'BN', 'province_code': 'PN', 'is_capital': False},
            {'name': 'Basista', 'city_code': 'BS', 'province_code': 'PN', 'is_capital': False},
            {'name': 'Bautista', 'city_code': 'BT', 'province_code': 'PN', 'is_capital': False},
            {'name': 'Bayambang', 'city_code': 'BY', 'province_code': 'PN', 'is_capital': False},
            {'name': 'Binalonan', 'city_code': 'BN', 'province_code': 'PN', 'is_capital': False},
            {'name': 'Binmaley', 'city_code': 'BM', 'province_code': 'PN', 'is_capital': False},
            {'name': 'Bolinao', 'city_code': 'BO', 'province_code': 'PN', 'is_capital': False},
            {'name': 'Bugallon', 'city_code': 'BG', 'province_code': 'PN', 'is_capital': False},
            {'name': 'Burgos', 'city_code': 'BR', 'province_code': 'PN', 'is_capital': False},
            {'name': 'Calasiao', 'city_code': 'CL', 'province_code': 'PN', 'is_capital': False},
            {'name': 'Dasol', 'city_code': 'DS', 'province_code': 'PN', 'is_capital': False},
            {'name': 'Infanta', 'city_code': 'IF', 'province_code': 'PN', 'is_capital': False},
            {'name': 'Labrador', 'city_code': 'LB', 'province_code': 'PN', 'is_capital': False},
            {'name': 'Laoac', 'city_code': 'LC', 'province_code': 'PN', 'is_capital': False},
            {'name': 'Mabini', 'city_code': 'MB', 'province_code': 'PN', 'is_capital': False},
            {'name': 'Malasiqui', 'city_code': 'ML', 'province_code': 'PN', 'is_capital': False},
            {'name': 'Manaoag', 'city_code': 'MN', 'province_code': 'PN', 'is_capital': False},
            {'name': 'Mangaldan', 'city_code': 'MG', 'province_code': 'PN', 'is_capital': False},
            {'name': 'Mangatarem', 'city_code': 'MT', 'province_code': 'PN', 'is_capital': False},
            {'name': 'Mapandan', 'city_code': 'MP', 'province_code': 'PN', 'is_capital': False},
            {'name': 'Natividad', 'city_code': 'NV', 'province_code': 'PN', 'is_capital': False},
            {'name': 'Pozorrubio', 'city_code': 'PZ', 'province_code': 'PN', 'is_capital': False},
            {'name': 'Rosales', 'city_code': 'RS', 'province_code': 'PN', 'is_capital': False},
            {'name': 'San Fabian', 'city_code': 'SF', 'province_code': 'PN', 'is_capital': False},
            {'name': 'San Jacinto', 'city_code': 'SJ', 'province_code': 'PN', 'is_capital': False},
            {'name': 'San Manuel', 'city_code': 'SM', 'province_code': 'PN', 'is_capital': False},
            {'name': 'San Nicolas', 'city_code': 'SN', 'province_code': 'PN', 'is_capital': False},
            {'name': 'San Quintin', 'city_code': 'SQ', 'province_code': 'PN', 'is_capital': False},
            {'name': 'Santa Barbara', 'city_code': 'SB', 'province_code': 'PN', 'is_capital': False},
            {'name': 'Santa Maria', 'city_code': 'SM', 'province_code': 'PN', 'is_capital': False},
            {'name': 'Santo Tomas', 'city_code': 'ST', 'province_code': 'PN', 'is_capital': False},
            {'name': 'Sison', 'city_code': 'SS', 'province_code': 'PN', 'is_capital': False},
            {'name': 'Sual', 'city_code': 'SL', 'province_code': 'PN', 'is_capital': False},
            {'name': 'Tayug', 'city_code': 'TY', 'province_code': 'PN', 'is_capital': False},
            {'name': 'Umingan', 'city_code': 'UM', 'province_code': 'PN', 'is_capital': False},
            {'name': 'Urbiztondo', 'city_code': 'UB', 'province_code': 'PN', 'is_capital': False},
            {'name': 'Villasis', 'city_code': 'VS', 'province_code': 'PN', 'is_capital': False},
        ]

        # Create cities
        cities = {}
        for city_data in cities_data:
            province = provinces[city_data['province_code']]
            city, created = City.objects.get_or_create(
                city_code=city_data['city_code'],
                defaults={
                    'name': city_data['name'],
                    'province': province,
                    'is_capital': city_data['is_capital']
                }
            )
            cities[city_data['city_code']] = city
            if created:
                self.stdout.write(f'Created city: {city.name}')

        # Sample Barangays for major cities (this is a subset - in reality there are thousands)
        barangays_data = [
            # Manila City
            {'name': 'Barangay 1', 'barangay_code': 'MN001', 'city_code': 'MN'},
            {'name': 'Barangay 2', 'barangay_code': 'MN002', 'city_code': 'MN'},
            {'name': 'Barangay 3', 'barangay_code': 'MN003', 'city_code': 'MN'},
            {'name': 'Barangay 4', 'barangay_code': 'MN004', 'city_code': 'MN'},
            {'name': 'Barangay 5', 'barangay_code': 'MN005', 'city_code': 'MN'},
            {'name': 'Barangay 6', 'barangay_code': 'MN006', 'city_code': 'MN'},
            {'name': 'Barangay 7', 'barangay_code': 'MN007', 'city_code': 'MN'},
            {'name': 'Barangay 8', 'barangay_code': 'MN008', 'city_code': 'MN'},
            {'name': 'Barangay 9', 'barangay_code': 'MN009', 'city_code': 'MN'},
            {'name': 'Barangay 10', 'barangay_code': 'MN010', 'city_code': 'MN'},
            
            # Quezon City
            {'name': 'Alicia', 'barangay_code': 'QC001', 'city_code': 'QC'},
            {'name': 'Amihan', 'barangay_code': 'QC002', 'city_code': 'QC'},
            {'name': 'Apolonio Samson', 'barangay_code': 'QC003', 'city_code': 'QC'},
            {'name': 'Aurora', 'barangay_code': 'QC004', 'city_code': 'QC'},
            {'name': 'Baesa', 'barangay_code': 'QC005', 'city_code': 'QC'},
            {'name': 'Bagbag', 'barangay_code': 'QC006', 'city_code': 'QC'},
            {'name': 'Bagong Silangan', 'barangay_code': 'QC007', 'city_code': 'QC'},
            {'name': 'Bagong Pag-asa', 'barangay_code': 'QC008', 'city_code': 'QC'},
            {'name': 'Bahay Toro', 'barangay_code': 'QC009', 'city_code': 'QC'},
            {'name': 'Balingasa', 'barangay_code': 'QC010', 'city_code': 'QC'},
            
            # Laoag City
            {'name': 'Barangay 1', 'barangay_code': 'LC001', 'city_code': 'LC'},
            {'name': 'Barangay 2', 'barangay_code': 'LC002', 'city_code': 'LC'},
            {'name': 'Barangay 3', 'barangay_code': 'LC003', 'city_code': 'LC'},
            {'name': 'Barangay 4', 'barangay_code': 'LC004', 'city_code': 'LC'},
            {'name': 'Barangay 5', 'barangay_code': 'LC005', 'city_code': 'LC'},
            {'name': 'Barangay 6', 'barangay_code': 'LC006', 'city_code': 'LC'},
            {'name': 'Barangay 7', 'barangay_code': 'LC007', 'city_code': 'LC'},
            {'name': 'Barangay 8', 'barangay_code': 'LC008', 'city_code': 'LC'},
            {'name': 'Barangay 9', 'barangay_code': 'LC009', 'city_code': 'LC'},
            {'name': 'Barangay 10', 'barangay_code': 'LC010', 'city_code': 'LC'},
            
            # Vigan City
            {'name': 'Barangay 1', 'barangay_code': 'VG001', 'city_code': 'VG'},
            {'name': 'Barangay 2', 'barangay_code': 'VG002', 'city_code': 'VG'},
            {'name': 'Barangay 3', 'barangay_code': 'VG003', 'city_code': 'VG'},
            {'name': 'Barangay 4', 'barangay_code': 'VG004', 'city_code': 'VG'},
            {'name': 'Barangay 5', 'barangay_code': 'VG005', 'city_code': 'VG'},
            {'name': 'Barangay 6', 'barangay_code': 'VG006', 'city_code': 'VG'},
            {'name': 'Barangay 7', 'barangay_code': 'VG007', 'city_code': 'VG'},
            {'name': 'Barangay 8', 'barangay_code': 'VG008', 'city_code': 'VG'},
            {'name': 'Barangay 9', 'barangay_code': 'VG009', 'city_code': 'VG'},
            {'name': 'Barangay 10', 'barangay_code': 'VG010', 'city_code': 'VG'},
            
            # San Fernando City, La Union
            {'name': 'Barangay 1', 'barangay_code': 'SF001', 'city_code': 'SF'},
            {'name': 'Barangay 2', 'barangay_code': 'SF002', 'city_code': 'SF'},
            {'name': 'Barangay 3', 'barangay_code': 'SF003', 'city_code': 'SF'},
            {'name': 'Barangay 4', 'barangay_code': 'SF004', 'city_code': 'SF'},
            {'name': 'Barangay 5', 'barangay_code': 'SF005', 'city_code': 'SF'},
            {'name': 'Barangay 6', 'barangay_code': 'SF006', 'city_code': 'SF'},
            {'name': 'Barangay 7', 'barangay_code': 'SF007', 'city_code': 'SF'},
            {'name': 'Barangay 8', 'barangay_code': 'SF008', 'city_code': 'SF'},
            {'name': 'Barangay 9', 'barangay_code': 'SF009', 'city_code': 'SF'},
            {'name': 'Barangay 10', 'barangay_code': 'SF010', 'city_code': 'SF'},
            
            # Lingayen, Pangasinan
            {'name': 'Barangay 1', 'barangay_code': 'LY001', 'city_code': 'LY'},
            {'name': 'Barangay 2', 'barangay_code': 'LY002', 'city_code': 'LY'},
            {'name': 'Barangay 3', 'barangay_code': 'LY003', 'city_code': 'LY'},
            {'name': 'Barangay 4', 'barangay_code': 'LY004', 'city_code': 'LY'},
            {'name': 'Barangay 5', 'barangay_code': 'LY005', 'city_code': 'LY'},
            {'name': 'Barangay 6', 'barangay_code': 'LY006', 'city_code': 'LY'},
            {'name': 'Barangay 7', 'barangay_code': 'LY007', 'city_code': 'LY'},
            {'name': 'Barangay 8', 'barangay_code': 'LY008', 'city_code': 'LY'},
            {'name': 'Barangay 9', 'barangay_code': 'LY009', 'city_code': 'LY'},
            {'name': 'Barangay 10', 'barangay_code': 'LY010', 'city_code': 'LY'},
        ]

        # Create barangays
        for barangay_data in barangays_data:
            city = cities[barangay_data['city_code']]
            barangay, created = Barangay.objects.get_or_create(
                barangay_code=barangay_data['barangay_code'],
                defaults={
                    'name': barangay_data['name'],
                    'city': city
                }
            )
            if created:
                self.stdout.write(f'Created barangay: {barangay.name}')

        self.stdout.write(
            self.style.SUCCESS(
                f'Successfully populated location data! '
                f'Created {Region.objects.count()} regions, '
                f'{Province.objects.count()} provinces, '
                f'{City.objects.count()} cities, '
                f'{Barangay.objects.count()} barangays.'
            )
        )
