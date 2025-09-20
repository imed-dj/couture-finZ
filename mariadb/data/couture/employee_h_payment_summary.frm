TYPE=VIEW
query=select `ey`.`id` AS `employee_id`,concat(`ey`.`first_name`,\' \',`ey`.`last_name`) AS `full_name`,ifnull(sum(`ep`.`amount_due`),0) AS `total_due`,ifnull(sum(`ep`.`amount_paid`),0) AS `total_paid`,ifnull(sum(`ep`.`amount_due`),0) - ifnull(sum(`ep`.`amount_paid`),0) AS `remaining` from (`couture`.`employee_h` `ey` left join `couture`.`employee_h_payments` `ep` on(`ey`.`id` = `ep`.`employee_id`)) group by `ey`.`id`
md5=ccea26b1a8e06ce6b2b8e4cfbb1b3b9e
updatable=0
algorithm=0
definer_user=root
definer_host=localhost
suid=2
with_check_option=0
timestamp=0001754495469891900
create-version=2
source=select\n    `ey`.`id` as `employee_id`,\n    concat(`ey`.`first_name`, \' \', `ey`.`last_name`) as `full_name`,\n    ifnull(sum(`ep`.`amount_due`), 0) as `total_due`,\n    ifnull(sum(`ep`.`amount_paid`), 0) as `total_paid`,\n    ifnull(sum(`ep`.`amount_due`), 0) - ifnull(sum(`ep`.`amount_paid`), 0) as `remaining`\nfrom\n    (`couture`.`employee_h` `ey`\nleft join `couture`.`employee_h_payments` `ep` on\n    (`ey`.`id` = `ep`.`employee_id`))\ngroup by\n    `ey`.`id`
client_cs_name=utf8mb4
connection_cl_name=utf8mb4_uca1400_ai_ci
view_body_utf8=select `ey`.`id` AS `employee_id`,concat(`ey`.`first_name`,\' \',`ey`.`last_name`) AS `full_name`,ifnull(sum(`ep`.`amount_due`),0) AS `total_due`,ifnull(sum(`ep`.`amount_paid`),0) AS `total_paid`,ifnull(sum(`ep`.`amount_due`),0) - ifnull(sum(`ep`.`amount_paid`),0) AS `remaining` from (`couture`.`employee_h` `ey` left join `couture`.`employee_h_payments` `ep` on(`ey`.`id` = `ep`.`employee_id`)) group by `ey`.`id`
mariadb-version=110802
