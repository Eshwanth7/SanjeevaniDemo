class BloodBank {
  final String name;
  final String address;
  final double distance;
  final Map<String, int> bloodInventory;

  BloodBank({
    required this.name,
    required this.address,
    required this.distance,
    required this.bloodInventory,
  });
}
