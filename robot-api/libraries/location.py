import json
import random
import os

script_dir = os.path.dirname(os.path.abspath(__file__))

# Read Province-vi.json
with open(os.path.join(script_dir, '../data/Province-vi.json'), 'r', encoding='utf-8') as file:
    province_vi_data = json.load(file)

# Read province_place.json
with open(os.path.join(script_dir, '../data/province_place.json'), 'r', encoding='utf-8') as file:
    province_place_data = json.load(file)

# Combine the data into a single map
combined_data = []

# Iterate over province_vi_data to create a mapping of province codes
province_code_map = {province['code']: province for province in province_vi_data}

# Iterate over province_place_data and map business places to province codes
for place in province_place_data:
    province_code = place['code']
    if province_code in province_code_map:
        province = province_code_map[province_code]
        province['businessPlace'] = place['businessPlace']


for province in province_vi_data:
    for district in province['districts']:
        for ward in district['wards']:
            combined_data.append({
                'province': province['code'],
                'province_name': province['type'] + ' ' + province['province'],
                'district': district['code'],
                'district_name': district['type'] + ' ' + district['district'],
                'commune': ward['code'],
                'commune_name': ward['type'] + ' ' + ward['ward'],
                'business_place': province['businessPlace'],
                'region': province['region']
            })


# Print the combined data
def random_location():
    random_location = random.choice(combined_data)
    return random_location

