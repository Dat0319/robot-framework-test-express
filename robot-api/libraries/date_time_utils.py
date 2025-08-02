from datetime import timedelta, datetime

def get_iso_8601_datetime(minute=None, second=None, hour=None, day=None):
    now = datetime.utcnow()
    if second is not None:
        now = now + timedelta(seconds=int(second))
    if minute is not None:
        now = now + timedelta(minutes=int(minute))
    if hour is not None:
        now = now + timedelta(hours=int(hour))
    if day is not None:
        now = now + timedelta(days=int(day))
    return now.strftime("%Y-%m-%dT%H:%M:%S.%f")[:-3] + "Z"

def total_time(components):
    total_minutes = 0
    for component in components:
        start_time = component['tariff_restriction']['start_time']
        end_time = component['tariff_restriction']['end_time']
        start_minute = int(start_time.split(":")[0]) * 60 + int(start_time.split(":")[1])
        end_minute = int(end_time.split(":")[0]) * 60 + int(end_time.split(":")[1])
        if start_minute > end_minute:
            end_minute += 24 * 60
        total_minutes += end_minute - start_minute
    return total_minutes