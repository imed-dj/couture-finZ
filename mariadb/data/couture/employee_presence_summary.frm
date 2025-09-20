TYPE=VIEW
query=select `ej`.`id` AS `employee_id`,concat(`ej`.`first_name`,\' \',`ej`.`last_name`) AS `full_name`,count(case when `ep`.`status` = \'full_day\' then 1 end) AS `full_days`,count(case when `ep`.`status` = \'half_day\' then 1 end) AS `half_days`,count(case when `ep`.`status` = \'absent\' then 1 end) AS `absent_days`,count(`ep`.`id`) AS `total_days_recorded` from (`couture`.`employee_j` `ej` left join `couture`.`employee_presences` `ep` on(`ej`.`id` = `ep`.`employee_id`)) group by `ej`.`id`
md5=1aa042c94d3ffeb2510e8e4e62b13153
updatable=0
algorithm=0
definer_user=root
definer_host=localhost
suid=2
with_check_option=0
timestamp=0001754247794903591
create-version=2
source=select\n    `ej`.`id` as `employee_id`,\n    concat(`ej`.`first_name`, \' \', `ej`.`last_name`) as `full_name`,\n    count(case when `ep`.`status` = \'full_day\' then 1 end) as `full_days`,\n    count(case when `ep`.`status` = \'half_day\' then 1 end) as `half_days`,\n    count(case when `ep`.`status` = \'absent\' then 1 end) as `absent_days`,\n    count(`ep`.`id`) as `total_days_recorded`\nfrom\n    (`couture`.`employee_j` `ej`\nleft join `couture`.`employee_presences` `ep` on\n    (`ej`.`id` = `ep`.`employee_id`))\ngroup by\n    `ej`.`id`
client_cs_name=utf8mb4
connection_cl_name=utf8mb4_uca1400_ai_ci
view_body_utf8=select `ej`.`id` AS `employee_id`,concat(`ej`.`first_name`,\' \',`ej`.`last_name`) AS `full_name`,count(case when `ep`.`status` = \'full_day\' then 1 end) AS `full_days`,count(case when `ep`.`status` = \'half_day\' then 1 end) AS `half_days`,count(case when `ep`.`status` = \'absent\' then 1 end) AS `absent_days`,count(`ep`.`id`) AS `total_days_recorded` from (`couture`.`employee_j` `ej` left join `couture`.`employee_presences` `ep` on(`ej`.`id` = `ep`.`employee_id`)) group by `ej`.`id`
mariadb-version=110802
